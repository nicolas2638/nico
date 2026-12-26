import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import worker from "../src/index.js";

const MiB = 1024 * 1024;
const code = "a".repeat(64);
const checksum = data => createHash("sha1").update(data).digest("hex");
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../migrations/0001_private.sql", import.meta.url), "utf8"));

function bind(statement, args) {
    return {
        all: async () => ({results:statement.all(...args)}),
        first: async () => statement.get(...args),
        run: async () => ({meta:statement.run(...args)})
    };
}

const env = {
    DB: {prepare(sql) {
        const statement = db.prepare(sql);
        return {...bind(statement, []), bind:(...args) => bind(statement, args)};
    }},
    PAIR_CODE_HASH:createHash("sha256").update(code).digest("hex"),
    PRIVATE_STORAGE_V2_ENABLED:"true",
    B2_KEY_ID:"test",
    B2_APPLICATION_KEY:"test",
    B2_BUCKET_ID:"bucket"
};
const request = (path, init, e = env) => worker.fetch(new Request("https://example.test" + path, init), e);
const incoming = (body, length, sha) => ({
    method:"POST", body, duplex:"half",
    headers:{...first, "content-length":String(length), "x-content-sha1":sha}
});

const B2 = new Map();
let bucketType = "allPrivate", corruptUpload = false, corruptDownload = false;
let streamUploads = 0;
const fixedLengths = [];

// Node does not provide Cloudflare's FixedLengthStream. Model its byte-count contract.
globalThis.FixedLengthStream = class extends TransformStream {
    constructor(expected) {
        let count = 0;
        super({
            transform(chunk, controller) {
                count += chunk.byteLength;
                if (count > expected) throw Error("too many upload bytes");
                controller.enqueue(chunk);
            },
            flush() {
                if (count !== expected) throw Error("incomplete upload");
            }
        });
        fixedLengths.push(expected);
    }
};
globalThis.fetch = async (url, options) => {
    const u = new URL(url);
    assert.equal(options.redirect, "error");
    assert.equal(options.headers.Origin, undefined);
    const operation = u.pathname.split("/").at(-1);
    switch (operation) {
    case "b2_authorize_account":
        return Response.json({accountId:"account", authorizationToken:"temporary", apiInfo:{storageApi:{
            apiUrl:"https://api001.backblazeb2.com", downloadUrl:"https://f001.backblazeb2.com",
            allowed:{buckets:[{id:"bucket"}], namePrefix:"nicolas-hub/"}
        }}});
    case "b2_list_buckets":
        return Response.json({buckets:[{bucketType}]});
    case "b2_get_upload_url":
        return Response.json({uploadUrl:"https://pod001.backblaze.com/b2api/v3/b2_upload_file", authorizationToken:"upload-token"});
    case "b2_upload_file": {
        const fileName = decodeURIComponent(options.headers["X-Bz-File-Name"]);
        const digest = createHash("sha1");
        let length = 0;
        if (options.body instanceof ReadableStream) {
            streamUploads++;
            for await (const chunk of options.body) {
                digest.update(chunk);
                length += chunk.byteLength;
            }
        } else {
            digest.update(options.body);
            length = options.body.byteLength;
        }
        const contentSha1 = digest.digest("hex");
        assert.match(fileName, /^nicolas-hub\/[a-f0-9-]{36}$/);
        assert.equal(options.headers.Authorization, "upload-token");
        assert.equal(options.headers["X-Bz-Content-Sha1"], contentSha1);
        assert.equal(options.headers["X-Bz-Server-Side-Encryption"], "AES256");
        assert.equal(options.headers["X-Bz-Info-b2-cache-control"], "no-store");
        const fileId = "file-" + B2.size;
        B2.set(fileId, {length, contentSha1});
        return Response.json({fileId, fileName, contentLength:corruptUpload ? length+1 : length, contentSha1});
    }
    case "b2_download_file_by_id": {
        assert.equal(options.cache, "no-store");
        assert.equal(options.headers.Authorization, "temporary");
        const item = B2.get(u.searchParams.get("fileId"));
        return new Response(item.length === 3 ? "abc" : zeroStream(item.length), {headers:{
            "content-length":String(item.length + Number(corruptDownload)),
            "x-bz-content-sha1":item.contentSha1,
            "x-bz-file-name":"private-provider-name"
        }});
    }
    default:
        throw Error("unexpected B2 operation");
    }
};

function zeroStream(length) {
    const chunk = new Uint8Array(MiB);
    return new ReadableStream({
        pull(controller) {
            if (length === 0) return controller.close();
            const count = Math.min(chunk.byteLength, length);
            controller.enqueue(chunk.subarray(0, count));
            length -= count;
        }
    });
}

function zeroChecksum(size) {
    const hash = createHash("sha1");
    const chunk = new Uint8Array(MiB);
    for (let remaining = size; remaining > 0; remaining -= chunk.length) {
        hash.update(chunk.subarray(0, Math.min(remaining, chunk.length)));
    }
    return hash.digest("hex");
}

async function pair(value) {
    return request("/v1/pair", {method:"POST", body:JSON.stringify({code:value})});
}
const list = async (headers, query = "") => {
    const response = await request("/v1/files" + query, {headers});
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    return (await response.json()).files;
};

assert.equal((await request("/v1/files", {}, {})).status, 503);
const {PRIVATE_STORAGE_V2_ENABLED:enabled, ...configuredExceptActivation} = env;
assert.equal((await request("/v1/files", {}, {...configuredExceptActivation, PRIVATE_ENABLED:enabled})).status, 503);
assert.equal((await request("/health", {}, {})).status, 200);
assert.equal((await request("/v1/files?large=1")).status, 401);
assert.equal((await request("/v1/files?large=1", {headers:{origin:"null"}})).status, 403);
assert.equal((await pair("b".repeat(64))).status, 401);
const paired = await pair(code);
assert.equal(paired.status, 201);
const {token} = await paired.json();
assert.match(token, /^[a-f0-9]{64}$/);
assert.notEqual(db.prepare("SELECT token_hash FROM devices").get().token_hash, token);
const first = {authorization:"Bearer " + token};
const second = {authorization:"Bearer " + (await (await pair(code)).json()).token};
const post = "/v1/files?name=archive.apk";

assert.equal((await request(post, incoming(new Uint8Array(1), 90*MiB+1, "a".repeat(40)))).status, 413);
assert.equal((await request(post, {method:"POST", headers:first, body:zeroStream(5*MiB+1), duplex:"half"})).status, 413);
assert.equal((await request(post, {method:"POST", headers:{...first,"x-content-sha1":"a".repeat(40)}, body:"abc"})).status, 411);
assert.equal((await request(post, incoming("abc", 3, "bad"))).status, 400);
assert.deepEqual(await list(first, "?large=1"), []);
const small = await request("/v1/files?name=test.ipa", {headers:first, method:"POST", body:"abc"});
assert.equal(small.status, 201);

const size = 32 * MiB;
const largeChecksum = zeroChecksum(size);
bucketType = "allPublic";
assert.equal((await request(post, incoming(zeroStream(size), size, largeChecksum))).status, 503);
assert.equal(B2.size, 1);
assert.equal(db.prepare("SELECT COUNT(*) AS count FROM files").get().count, 1);
bucketType = "allPrivate";

const modern = incoming(zeroStream(size), size, largeChecksum);
modern.headers["x-file-name"] = encodeURIComponent("Archive privée.apk");
const uploaded = await request("/v1/files", modern);
assert.equal(uploaded.status, 201);
const record = await uploaded.json();
assert.equal(record.size, size);
assert.equal(record.name, "Archive privée.apk");
assert.equal(streamUploads, 1);
assert.deepEqual(fixedLengths, [size]);
assert((await list(first)).every(item => item.size <= 5*MiB));
assert((await list(second, "?large=1")).some(item => item.id === record.id));
assert.equal((await request("/v1/files/" + record.id)).status, 401);

const privatePath = "/v1/files/" + record.id;
const downloaded = await request(privatePath, {headers:second});
assert.equal(downloaded.status, 200);
assert.equal(downloaded.headers.get("cache-control"), "no-store");
assert.equal(downloaded.headers.get("content-length"), String(size));
assert.equal(downloaded.headers.get("x-content-sha1"), largeChecksum);
assert.equal(downloaded.headers.get("x-bz-file-name"), null);
const receivedDigest = createHash("sha1");
for await (const chunk of downloaded.body) receivedDigest.update(chunk);
assert.equal(receivedDigest.digest("hex"), largeChecksum);
corruptDownload = true;
assert.equal((await request(privatePath, {headers:second})).status, 503);
corruptDownload = false;

assert.equal((await request("/v1/files?name=truncated.exe", incoming("abc", 4, checksum("abc")))).status, 503);
assert.equal(B2.size, 2);
corruptUpload = true;
assert.equal((await request("/v1/files?name=incomplete.exe", incoming("abc", 3, checksum("abc")))).status, 503);
assert(!(await list(second, "?large=1")).some(item => item.name.endsWith(".exe")));
assert.equal(db.prepare("SELECT COUNT(*) AS count FROM files WHERE state='pending'").get().count, 2);
corruptUpload = false;

const maximum = 90 * MiB;
const boundary = await request("/v1/files?name=maximum.exe", incoming(zeroStream(maximum), maximum, zeroChecksum(maximum)));
assert.equal(boundary.status, 201);
assert.equal((await boundary.json()).size, maximum);

// Pending and ready files share one quota. Two simultaneous reservations cannot exceed it.
const committed = db.prepare("SELECT SUM(size) AS bytes FROM files").get().bytes;
db.prepare("INSERT INTO files VALUES ('quota','quota',?,0,'pending',NULL)").run(8_000_000_000 - committed - 3);
const competing = await Promise.all([
    request("/v1/files?name=first.exe", incoming("abc", 3, checksum("abc"))),
    request("/v1/files?name=second.exe", incoming("abc", 3, checksum("abc")))
]);
assert.deepEqual(competing.map(response => response.status).sort(), [201, 409]);
assert.equal(db.prepare("SELECT SUM(size) AS bytes FROM files").get().bytes, 8_000_000_000);

assert.equal((await request("/v1/device/logout", {method:"POST", headers:first})).status, 200);
assert.equal((await request(privatePath, {headers:first})).status, 401);
assert((await list(second, "?large=1")).some(item => item.id === record.id));
console.log("Private transfer, catalogue, quota and session checks passed with local SQLite and mocked B2.");
