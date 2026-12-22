// Nicolas Hub private API — safe initial deployment.
// No private data is served until D1 and Backblaze credentials are configured.
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
    "access-control-allow-origin": "null"
  }
});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return json({
        service: "Nicolas Hub Private API",
        status: "setup_required",
        database_bound: Boolean(env.DB),
        storage_configured: Boolean(env.B2_KEY_ID && env.B2_APPLICATION_KEY && env.B2_BUCKET),
        authentication_enabled: false
      });
    }
    if (url.pathname.startsWith("/v1/")) {
      return json({error: "private_api_not_configured"}, 503);
    }
    return json({error: "not_found"}, 404);
  }
};
