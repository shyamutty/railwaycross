const ALLOWED_ORIGINS = new Set([
  "https://shyamutty.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173"
]);
const API_BASE = "https://api.railradar.in/v1";

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://shyamutty.github.io",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(origin) }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (!ALLOWED_ORIGINS.has(origin)) return json({ error: "Origin not allowed." }, 403, origin);
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, origin);
    if (!env.RAILRADAR_API_KEY) return json({ error: "RailRadar API key is not configured on the Worker." }, 503, origin);

    let body;
    try { body = await request.json(); }
    catch { return json({ error: "Request body must be valid JSON." }, 400, origin); }

    const numbers = [...new Set((Array.isArray(body.trainNumbers) ? body.trainNumbers : [])
      .map(value => String(value))
      .filter(value => /^[0-9]{4,6}$/.test(value)))];
    if (numbers.length === 0 || numbers.length > 8) {
      return json({ error: "Provide between 1 and 8 valid train numbers." }, 400, origin);
    }

    const snapshots = await Promise.all(numbers.map(async trainNumber => {
      try {
        const response = await fetch(`${API_BASE}/trains/${trainNumber}/live`, {
          headers: { "Authorization": `Bearer ${env.RAILRADAR_API_KEY}`, "Accept": "application/json" }
        });
        const payload = await response.json();
        if (!response.ok || !payload.success) {
          return { trainNumber, fetchedAt: new Date().toISOString(), error: `RailRadar returned HTTP ${response.status}.` };
        }
        return { trainNumber, fetchedAt: new Date().toISOString(), payload };
      } catch (error) {
        return { trainNumber, fetchedAt: new Date().toISOString(), error: "Unable to reach RailRadar." };
      }
    }));

    return json({ provider: "RailRadar", fetchedAt: new Date().toISOString(), snapshots }, 200, origin);
  }
};
