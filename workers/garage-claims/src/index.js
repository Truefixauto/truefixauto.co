import { decideClaim, monthKey, parseClaim, sha256Hex, IP_LIMIT, IP_WINDOW_MS, MONTHLY_PRIZES } from "./logic.js";

const ALLOWED_ORIGINS = new Set([
  "https://truefixauto.co",
  "https://www.truefixauto.co"
]);

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
  if (ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(origin) }
  });
}

async function hashValue(pepper, value) {
  return sha256Hex(pepper + ":" + value);
}

async function tooManyRequests(db, ipHash, now) {
  await db.prepare("DELETE FROM ip_hits WHERE hit_at < ?").bind(now - IP_WINDOW_MS).run();
  const row = await db.prepare("SELECT COUNT(*) AS n FROM ip_hits WHERE ip_hash = ? AND hit_at >= ?").bind(ipHash, now - IP_WINDOW_MS).first();
  if ((row && row.n) >= IP_LIMIT) return true;
  await db.prepare("INSERT INTO ip_hits (ip_hash, hit_at) VALUES (?, ?)").bind(ipHash, now).run();
  return false;
}

async function handleClaim(request, env) {
  const origin = request.headers.get("Origin") || "";
  if (!env.PEPPER) return json({ error: "Checker is not configured." }, 503, origin);
  let body;
  try { body = await request.json(); }
  catch { return json({ error: "Send a JSON claim." }, 400, origin); }
  const parsed = parseClaim(body);
  if (parsed.error) return json({ error: parsed.error }, 400, origin);

  const ip = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
  const ipHash = await hashValue(env.PEPPER, "ip:" + ip);
  if (await tooManyRequests(env.DB, ipHash, Date.now())) {
    return json({ error: "Too many claims from this network. Try again later." }, 429, origin);
  }

  const phoneHash = await hashValue(env.PEPPER, "phone:" + parsed.phone);
  const month = monthKey();
  const approvedEver = await env.DB.prepare("SELECT id FROM claims WHERE phone_hash = ? AND status = 'approved' LIMIT 1").bind(phoneHash).first();
  const approvedRow = await env.DB.prepare("SELECT COUNT(*) AS n FROM claims WHERE month_key = ? AND status = 'approved'").bind(month).first();
  const waitRow = await env.DB.prepare("SELECT COUNT(*) AS n FROM claims WHERE month_key = ? AND status = 'waitlist'").bind(month).first();
  const decision = decideClaim({
    everApproved: !!approvedEver,
    approvedThisMonth: approvedRow ? approvedRow.n : 0,
    waitlistThisMonth: waitRow ? waitRow.n : 0
  });

  const inserted = await env.DB.prepare(
    "INSERT INTO claims (phone_hash, month_key, status, created_at) VALUES (?, ?, ?, ?)"
  ).bind(phoneHash, month, decision.status, new Date().toISOString()).run();

  if (decision.status === "approved") {
    const recount = await env.DB.prepare("SELECT COUNT(*) AS n FROM claims WHERE month_key = ? AND status = 'approved'").bind(month).first();
    if (recount && recount.n > MONTHLY_PRIZES) {
      await env.DB.prepare("UPDATE claims SET status = 'waitlist' WHERE id = ?").bind(inserted.meta.last_row_id).run();
      const waitAgain = await env.DB.prepare("SELECT COUNT(*) AS n FROM claims WHERE month_key = ? AND status = 'waitlist'").bind(month).first();
      return json({ status: "waitlist", position: waitAgain ? waitAgain.n : 1 }, 200, origin);
    }
  }
  return json(decision, 200, origin);
}

async function handleStatus(env, origin) {
  const month = monthKey();
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM claims WHERE month_key = ? AND status = 'approved'").bind(month).first();
  const approvedCount = row ? row.n : 0;
  return json({
    month,
    approvedCount,
    remaining: Math.max(0, MONTHLY_PRIZES - approvedCount)
  }, 200, origin);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (!ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/status") return handleStatus(env, origin);
    if (request.method === "POST" && url.pathname === "/claim") return handleClaim(request, env);
    return json({ error: "Not found." }, 404, origin);
  }
};
