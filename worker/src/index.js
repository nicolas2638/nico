const LEGACY_MAX = 5 * 1024 * 1024;
const MAX = 90 * 1024 * 1024;
const CAP = 8_000_000_000;
const prefix = "nicolas-hub/";
const headers = {"cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer","content-security-policy":"default-src 'none'; frame-ancestors 'none'"};
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{...headers,"content-type":"application/json"}});
const fail=(s,e)=>json({error:e},s);
const hex=bytes=>Array.from(new Uint8Array(bytes), x=>x.toString(16).padStart(2,"0")).join("");
const hash=async (s,a="SHA-256")=>hex(await crypto.subtle.digest(a,typeof s==="string"?new TextEncoder().encode(s):s));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const validCode=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
const validChecksum=s=>typeof s==="string"&&/^[a-f0-9]{40}$/.test(s);
function equal(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
const configured=e=>Boolean(e.DB && e.B2_KEY_ID && e.B2_APPLICATION_KEY && e.B2_BUCKET_ID && validCode(e.PAIR_CODE_HASH) && e.PRIVATE_STORAGE_V2_ENABLED==="true");
async function limitedBody(req,limit){
 const len=req.headers.get("content-length");if(len!==null&&(!/^\d+$/.test(len)||Number(len)>limit))throw new Error("too_large");
 const chunks=[];let total=0;const r=req.body?.getReader();if(!r)return new Uint8Array();
 try {while(true){const {done,value}=await r.read();if(done)break;total+=value.byteLength;if(total>limit){await r.cancel();throw new Error("too_large");}chunks.push(value);}}finally{r.releaseLock();}
 const result=new Uint8Array(total);let n=0;for(const c of chunks){result.set(c,n);n+=c.length;}return result;
}
const allowedURL=s=>{const u=new URL(s);if(u.protocol!=="https:"||!(/\.(backblazeb2|backblaze)\.com$/.test(u.hostname))||u.username||u.password||u.port)throw new Error("storage");return u;};
async function checked(url,options){const response=await fetch(url,{...options,redirect:"error"});if(!response.ok)throw new Error("storage");return response;}
async function b2(env){
 const auth=await (await checked("https://api.backblazeb2.com/b2api/v4/b2_authorize_account",{headers:{Authorization:"Basic "+btoa(env.B2_KEY_ID+":"+env.B2_APPLICATION_KEY)}})).json();
 const s=auth.apiInfo.storageApi;
 if(s.allowed?.buckets?.length!==1 || s.allowed.buckets[0].id!==env.B2_BUCKET_ID || s.allowed.namePrefix!==prefix)throw new Error("storage_scope");
 const api=allowedURL(s.apiUrl).origin, download=allowedURL(s.downloadUrl).origin;
 const call=async (op,body)=>(await checked(api+"/b2api/v3/"+op,{method:"POST",headers:{Authorization:auth.authorizationToken,"content-type":"application/json"},body:JSON.stringify(body)})).json();
 const buckets=await call("b2_list_buckets",{accountId:auth.accountId,bucketId:env.B2_BUCKET_ID});
 if(buckets.buckets?.length!==1||buckets.buckets[0].bucketType!=="allPrivate")throw new Error("storage_scope");
 return {
  async prepareUpload(id,checksum){
   const u=await call("b2_get_upload_url",{bucketId:env.B2_BUCKET_ID});
   const url=allowedURL(u.uploadUrl);
   const uploadHeaders={
    Authorization:u.authorizationToken,
    "X-Bz-File-Name":encodeURIComponent(prefix+id),
    "X-Bz-Content-Sha1":checksum,
    "X-Bz-Server-Side-Encryption":"AES256",
    "X-Bz-Info-b2-cache-control":"no-store",
    "content-type":"application/octet-stream"
   };
   return async body=>(await checked(url,{method:"POST",headers:uploadHeaders,body})).json();
  },
  async download(fileId){
   const u=new URL(download+"/b2api/v3/b2_download_file_by_id");u.searchParams.set("fileId",fileId);
   return checked(u,{headers:{Authorization:auth.authorizationToken},cache:"no-store"});
  }
 };
}
async function uploadStream(body,size,upload){
 const stream=new FixedLengthStream(size);
 const abort=new AbortController();
 try {
  const [result]=await Promise.all([
   upload(stream.readable),
   body.pipeTo(stream.writable,{signal:abort.signal})
  ]);
  return result;
 } finally {
  abort.abort();
 }
}
async function route(req,e){
 const u=new URL(req.url), p=u.pathname, m=req.method;
 if(m==="GET"&&(p==="/"||p==="/health")){
  return json({service:"Nicolas Hub Private API",status:configured(e)?"configured_not_storage_verified":"setup_required"});
 }
 if(!p.startsWith("/v1/"))return fail(404,"not_found");
 if(!configured(e))return fail(503,"setup_required");
 if(req.headers.has("origin"))return fail(403,"native_only");
 const db=e.DB, t=Math.floor(Date.now()/1000);
 if(p==="/v1/pair"&&m==="POST"){
  const window=t-t%3600;
  const rate=await db.prepare("INSERT INTO pairing_attempts (id,window,attempts) VALUES (1,?,1) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN window=excluded.window THEN attempts+1 ELSE 1 END, window=excluded.window RETURNING attempts").bind(window).first();
  if(!rate||rate.attempts>12)return fail(429,"try_later");
  let j;try{j=JSON.parse(new TextDecoder().decode(await limitedBody(req,2048)));}catch{return fail(400,"invalid_request");}
  if(!validCode(j?.code)||!equal(await hash(j.code),e.PAIR_CODE_HASH))return fail(401,"invalid_code");
  const token=random();const id=crypto.randomUUID();
  await db.prepare("DELETE FROM devices WHERE expires_at<=? OR revoked=1").bind(t).run();
  const inserted=await db.prepare("INSERT INTO devices (id,token_hash,expires_at) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM devices)<10").bind(id,await hash(token),t+90*86400).run();
  if(inserted.meta.changes!==1)return fail(409,"device_limit");
  return json({device_id:id,token,expires_at:t+90*86400},201);
 }
 const auth=req.headers.get("authorization")||"";
 if(!/^Bearer [a-f0-9]{64}$/.test(auth))return fail(401,"unauthorized");
 const device=await db.prepare("SELECT id FROM devices WHERE token_hash=? AND revoked=0 AND expires_at>?").bind(await hash(auth.slice(7)),t).first();
 if(!device)return fail(401,"unauthorized");
 if(p==="/v1/device/logout"&&m==="POST"){
  await db.prepare("UPDATE devices SET revoked=1 WHERE id=?").bind(device.id).run();return json({ok:true});
 }
 if(p==="/v1/files"&&m==="GET"){
  const maxSize=u.searchParams.get("large")==="1"?MAX:LEGACY_MAX;
  const {results}=await db.prepare("SELECT id,name,size,created_at FROM files WHERE state='ready' AND size<=? ORDER BY created_at DESC,id DESC LIMIT 1000").bind(maxSize).all();
  return json({files:results});
 }
 if(p==="/v1/files"&&m==="POST"){
  let name=u.searchParams.get("name");
  const encodedName=req.headers.get("x-file-name");
  if(encodedName!==null){
   try { name=decodeURIComponent(encodedName); }
   catch { return fail(400,"invalid_name"); }
  }
  if(!name||name.length>120||/[\/\\\x00-\x1f\x7f]/.test(name)||name==="."||name==="..")return fail(400,"invalid_name");
  if(req.headers.has("content-encoding"))return fail(415,"unsupported_encoding");
  const length=req.headers.get("content-length");
  const declared=length!==null&&/^\d+$/.test(length)?Number(length):null;
  if(length!==null&&declared===null)return fail(400,"invalid_length");
  if(declared>MAX)return fail(413,"file_too_large");
  if(!req.body||declared===0)return fail(400,"empty_file");
  let checksum=req.headers.get("x-content-sha1");
  let bytes, size;
  if(checksum===null){
   // Older clients can still send raw small files without a checksum header.
   bytes=await limitedBody(req,LEGACY_MAX);
   size=bytes.length;
   if(!size)return fail(400,"empty_file");
   if(declared!==null&&size!==declared)return fail(400,"invalid_length");
   checksum=await hash(bytes,"SHA-1");
  }else{
   if(!validChecksum(checksum))return fail(400,"invalid_checksum");
   if(declared===null)return fail(411,"length_required");
   size=declared;
  }
  const id=crypto.randomUUID();
  const storage=await b2(e);
  const upload=await storage.prepareUpload(id,checksum);
  const reservation=await db.prepare("INSERT INTO files(id,name,size,created_at,state) SELECT ?,?,?,?,'pending' WHERE (SELECT COALESCE(SUM(size),0) FROM files)+?<=? AND (SELECT COUNT(*) FROM files)<1000").bind(id,name,size,t,size,CAP).run();
  if(reservation.meta.changes!==1)return fail(409,"storage_limit");
  // Pending reservations stay charged against the quota after an uncertain upload.
  // Never delete a cloud object automatically after an uncertain metadata write.
  const result=bytes?await upload(bytes):await uploadStream(req.body,size,upload);
  if(typeof result.fileId!=="string"||!result.fileId||result.fileName!==prefix+id||
    Number(result.contentLength)!==size||result.contentSha1!==checksum)throw new Error("storage");
  const update=await db.prepare("UPDATE files SET state='ready',b2_id=? WHERE id=? AND state='pending'").bind(result.fileId,id).run();
  if(update.meta.changes!==1)throw new Error("metadata");
  return json({id,name,size,created_at:t},201);
 }
 const match=/^\/v1\/files\/([a-f0-9-]{36})$/.exec(p);
 if(match&&m==="GET"){
  const item=await db.prepare("SELECT b2_id,size FROM files WHERE id=? AND state='ready'").bind(match[1]).first();
  if(!item)return fail(404,"not_found");
  const storage=await b2(e),response=await storage.download(item.b2_id);
  const checksum=response.headers.get("x-bz-content-sha1");
  if(!response.body||response.headers.get("content-length")!==String(item.size)||!validChecksum(checksum)){
   await response.body?.cancel();
   throw new Error("storage");
  }
  return new Response(response.body,{headers:{...headers,"content-type":"application/octet-stream","content-disposition":"attachment","content-length":String(item.size),"x-content-sha1":checksum}});
 }
 return fail(404,"not_found");
}
export default {async fetch(req,e){try{return await route(req,e);}catch(err){return err?.message==="too_large"?fail(413,"file_too_large"):fail(503,"service_unavailable");}}};
