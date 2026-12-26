# Nicolas Hub private API — review branch (not deployed)

This is a backend implementation candidate, not an installed app or live service. The old production branch was deliberately left unchanged. Setting PRIVATE_STORAGE_V2_ENABLED to true is prohibited until configuration and real staging smoke tests have passed.

## Setup with the owner's Cloudflare & Backblaze dashboards (after approval)
- Use the existing Worker name, root worker, and the isolated review branch only after confirming the dashboard deployment target; do not change production automatically. Add an actual D1 ID under binding DB and apply migrations/0001_private.sql through D1's SQL console or wrangler. Never commit credentials.
- Configure a separate **allPrivate** bucket and create a restricted application key for just that bucket and prefix `nicolas-hub/`, with only readFiles, writeFiles and listBuckets capabilities (minimal read scope required to verify bucket type). The Worker checks both the key restriction and bucket privacy before every B2 operation. If that check fails, stop and fix configuration, never broaden the key to unrestricted. B2 native API v4 authorization, v3 upload/download calls.
- Cloudflare secret names: B2_KEY_ID, B2_APPLICATION_KEY, B2_BUCKET_ID, PAIR_CODE_HASH. Do not copy secret values here or in the app. Generate a 32-byte random code locally (hex, 64 characters) and compute SHA256 of the UTF-8 lowercase hex string locally; store only the resulting lowercase hash in PAIR_CODE_HASH. Treat the random code as a secret, not a short PIN. Leave PRIVATE_STORAGE_V2_ENABLED unset until tested. No browser CORS, all Origin requests denied, native HTTPS requests only.
- Keep the B2 bucket private and use Backblaze Caps & Alerts. Check account-wide stored data, old versions, download billing and Cloudflare's plan before enabling. The Worker reserves up to 8,000,000,000 bytes across pending and ready rows in D1, with 1,000 records, 10 devices and 12 pairing attempts per hour. This leaves 2 GB of the Backblaze free allocation available for other account usage. If an upload outcome is uncertain, reconcile the pending reservation against the corresponding B2 object before recovering its quota. The app creates a new ID on each upload and leaves existing files intact.
- Test isolated staging with synthetic data below 5 MiB, at 32 MiB and at 90 MiB. Verify authenticated upload and export, byte count and checksum, second-device visibility, rejection above the limit, an interrupted upload and logout. Verify an anonymous request and a browser-origin request are rejected, and a public bucket fails the storage check. Measure actual Cloudflare CPU and B2 usage on the intended account before importing private data.
- The native iPhone client stores its token in Keychain. Android, Windows, macOS and the public website require separate client work for private access. Tokens expire after 90 days. The owner can revoke a token via D1 with `UPDATE devices SET revoked=1 WHERE id=...`.

## Transfer protocol

1. Pair with `POST /v1/pair` and JSON `{"code":"…"}`. Use the returned bearer token for every file request.
2. Upload raw bytes to `POST /v1/files` with `Content-Length`, `X-File-Name` as percent-encoded UTF-8 and `X-Content-SHA1` as a lowercase hexadecimal transfer checksum. The Worker streams up to 90 MiB via a `FixedLengthStream` so B2 gets the declared length. B2 verifies the checksum and encrypts the object with SSE-B2. B2 receives an opaque object name. The display name is stored in D1. The Worker marks the record ready after B2 confirms the name, length and checksum.
3. Use `GET /v1/files?large=1` to see all ready files and `GET /v1/files/{id}` for a streamed download with `X-Content-SHA1`. The catalog is shared among paired devices. The Worker bypasses the Cloudflare cache when fetching a private object and returns `Cache-Control: no-store`.
4. Older clients can still submit `POST /v1/files?name=example.txt` without a checksum header and see files up to 5 MiB through `GET /v1/files`. `POST /v1/device/logout` revokes the current token on either client.

## Free plan limits

- Cloudflare Workers Free allows 100,000 requests per day, 10 ms of CPU per invocation and up to 100 MB per incoming request on a Free zone. The 90 MiB app limit is 94,371,840 bytes. Downloads stream through the Worker. [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- D1 Free includes 5 GB of metadata storage, 5 million row reads and 100,000 writes per day. [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- Backblaze B2 includes the first 10 GB of storage and standard egress up to three times average monthly storage. Additional standard egress costs $0.01/GB. Confirm any Cloudflare partner egress benefit on the chosen account and route during staging. [B2 pricing](https://www.backblaze.com/cloud-storage/pricing/) · [B2 data caps](https://www.backblaze.com/docs/cloud-storage-data-caps-and-alerts)

## Checks
Run `npm test` from `worker/` with Node 24. Tests use the D1 migration on local in-memory SQLite and mock B2 and Cloudflare's fixed-length stream. They cover a 32 MiB round trip, a 90 MiB upload, two paired devices, legacy list compatibility, malformed and incomplete transfers, pending visibility, concurrent quota reservations and revocation. Cloud staging and native-device checks are pending approval.
