# Nicolas Hub — Cloudflare Git deployment

This directory contains a **safe, nonfunctional bootstrap Worker**. It does not accept a personal code, read files, or expose private data. Do not mistake a successful deployment for completed authentication.

## Connect GitHub in Cloudflare

1. Workers & Pages > nicolas-hub-private > Settings > Builds / Git repository (UI labels may vary).
2. Connect GitHub repository `nicolas2638/nico` and select branch `fix/private-access-1-0-0`.
3. Set **Root directory** to `worker`.
4. Use **Build command** `true` (or leave blank if permitted).
5. Use **Deploy command** `npx wrangler deploy`. The Worker entrypoint is `worker/src/index.js`.
6. Confirm the deployment updates the existing `nicolas-hub-private` Worker, not a second unintended project.
7. Open /health: it should report `setup_required`.

Do not connect GitHub Actions to deploy using a permanent Cloudflare API token stored in a public repo. Cloudflare's own Git integration is preferable.

## Next steps (not yet implemented)

- Bind D1 under the variable name `DB`. Add the actual database ID in Cloudflare's deployment configuration; never guess it.
- Create secrets in Cloudflare only: `B2_KEY_ID`, `B2_APPLICATION_KEY`, `B2_BUCKET`, and required B2 endpoint. Do not paste secret values into ChatGPT, source control, or client apps.
- Implement server-side password setup with Argon2id or a reviewed equivalent, rate limiting, device token rotation/revocation, D1 migrations, and authenticated B2 file operations.
- Add native secure token storage and sync clients before releasing the four apps.
- Restrict CORS to intended origins. Native apps should use HTTPS and authorization headers.
- Do not enable private file access or store any user files until security tests pass.

The Worker intentionally returns HTTP 503 for all /v1/ routes.
