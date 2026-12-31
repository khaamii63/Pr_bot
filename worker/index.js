const API_BASE = "https://api.pr.social/api/v1";

const ALLOWED_ENDPOINTS = new Set([
  "accounts/add", "getOrder", "getOrders", "check", "report",
  "ignore", "cancel", "accounts/limits"
]);

function corsHeaders(origin, allowedOrigin) {
  const permitted = allowedOrigin === "*" || origin === allowedOrigin;
  return {
    "Access-Control-Allow-Origin": permitted ? (allowedOrigin === "*" ? "*" : allowedOrigin) : "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = env.ALLOWED_ORIGIN || "*";
    const headers = corsHeaders(origin, allowedOrigin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return Response.json({ ok: true, message: "BIKA BOSS BOT backend actif" }, { headers });
    }

    if (url.pathname === "/api/pr-social" && request.method === "POST") {
      if (!env.PR_SOCIAL_API_TOKEN) {
        return Response.json({ error: "Le secret PR_SOCIAL_API_TOKEN n'est pas configuré." }, { status: 503, headers });
      }

      let payload;
      try {
        payload = await request.json();
      } catch {
        return Response.json({ error: "Corps JSON invalide." }, { status: 400, headers });
      }

      const endpoint = String(payload.endpoint || "");
      if (!ALLOWED_ENDPOINTS.has(endpoint)) {
        return Response.json({ error: "Endpoint non autorisé." }, { status: 400, headers });
      }

      // Le format exact des champs et la méthode HTTP doivent être confirmés
      // dans la documentation PR Social avant d'activer les opérations réelles.
      const upstream = await fetch(`${API_BASE}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${env.PR_SOCIAL_API_TOKEN}`
        },
        body: JSON.stringify(payload.data || {})
      });

      const responseText = await upstream.text();
      return new Response(responseText, {
        status: upstream.status,
        headers: { ...headers, "Content-Type": upstream.headers.get("Content-Type") || "application/json" }
      });
    }

    return Response.json({ error: "Route introuvable." }, { status: 404, headers });
  }
};