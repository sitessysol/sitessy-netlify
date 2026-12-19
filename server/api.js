import { timingSafeEqual, createHash } from "node:crypto";
import { deliver } from "./mail.js";
import { services } from "../src/content.js";
import { defaults } from "../src/editor.js";
const digest = (s) => createHash("sha256").update(s).digest();
const weekdayStarts = Array.from({ length: 27 }, (_, i) => {
  const hour = 9 + Math.floor(i / 2);
  return String(hour).padStart(2, "0") + (i % 2 ? ":30" : ":00");
});
export function times(env) {
  const starts =
    env.BOOKING_TIMES_IST?.split(",").map((t) => t.trim()) ?? weekdayStarts;
  const result = [];
  const now = Date.now();
  for (let day = 0; day < 15; day++) {
    const date = new Date(now + day * 86400000 + 19800000);
    if ([0, 6].includes(date.getUTCDay())) continue;
    for (const time of starts) {
      if (!/^([01]\d|2[0-3]):(00|30)$/.test(time)) continue;
      const start = new Date(
        date.toISOString().slice(0, 10) + "T" + time + "+05:30",
      );
      if (+start > now + 86400000) result.push(start.toISOString());
    }
  }
  return [...new Set(result)].sort();
}
const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function handle(req, db, env, waitUntil) {
  const op = new URL(req.url).searchParams.get("op");
  const query = async (s, p = []) => (await db.query(s, p)).rows;
  const bad = (error, status = 400) => json({ error }, status);
  if (req.method === "GET" && op === "public") {
    const occupied = new Set(
      (
        await query("SELECT slot FROM leads WHERE NOT cancelled AND slot>now()")
      ).map((x) => new Date(x.slot).toISOString()),
    );
    return json({
      slots: times(env).filter((t) => !occupied.has(t)),
      content: Object.fromEntries(
        (await query("SELECT * FROM content")).map((x) => [x.key, x.body]),
      ),
    });
  }
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return bad("Invalid request", 405);
  const raw = await req.text();
  if (raw.length > 14000) return bad("Request too large");
  const b = JSON.parse(raw);
  if (!b || typeof b !== "object") return bad("Invalid request");
  const str = (k) => (typeof b[k] === "string" ? b[k].trim() : "");
  const id = str("id");
  const validId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id);
  if (op === "inquire") {
    const name = str("name"),
      email = str("email").toLowerCase(),
      message = str("message"),
      service = str("service"),
      slot = str("slot") || null;
    if (
      !validId ||
      str("website") ||
      !name ||
      name.length > 100 ||
      !message ||
      message.length > 4000 ||
      email.length > 254 ||
      !/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) ||
      ![...services.map((s) => s[0]), "Help me decide"].includes(service)
    )
      return bad("Check your email, service, name and brief.");
    if (slot && !times(env).includes(slot))
      return bad("Choose an available time.", 409);
    try {
      const inserted = await query(
        "INSERT INTO leads(id,name,email,message,service,slot) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO NOTHING RETURNING id",
        [id, name, email, message, service, slot],
      );
      if (
        !inserted.length &&
        !(
          await query(
            "SELECT id FROM leads WHERE id=$1 AND email=$2 AND slot IS NOT DISTINCT FROM $3 AND message=$4 AND name=$5 AND service=$6",
            [id, email, slot, message, name, service],
          )
        ).length
      )
        return bad("Please retry with a new reference.", 409);
    } catch (e) {
      if (e.code === "23505")
        return bad("That time has just been taken. Choose another slot.", 409);
      throw e;
    }
    waitUntil(deliver(db, env));
    return json({ ok: true });
  }
  if (
    !env.ADMIN_TOKEN ||
    env.ADMIN_TOKEN.length < 32 ||
    !timingSafeEqual(
      digest(req.headers.get("authorization") || ""),
      digest("Bearer " + env.ADMIN_TOKEN),
    )
  )
    return bad("Sign in with your studio access key.", 401);
  if (op === "dashboard")
    return json({
      leads: await query(
        `SELECT l.*, (SELECT string_agg(kind||': '||CASE WHEN delivery IS NOT NULL THEN delivery WHEN provider_id IS NOT NULL THEN 'accepted' WHEN attempts>=6 THEN 'failed' ELSE 'queued' END,', ') FROM mail WHERE lead=l.id) AS mail FROM leads l ORDER BY created DESC LIMIT 500`,
      ),
      content: await query("SELECT * FROM content"),
      mailReady: Boolean(env.RESEND_API_KEY && env.MAIL_FROM),
    });
  if (
    op === "publish" &&
    Object.hasOwn(defaults, str("key")) &&
    str("body") &&
    str("body").length <= 1500
  ) {
    await query(
      "INSERT INTO content VALUES ($1,$2) ON CONFLICT(key) DO UPDATE SET body=excluded.body",
      [str("key"), str("body")],
    );
    return json({ ok: true });
  }
  if (!validId) return bad("Unknown record");
  if (
    op === "edit" &&
    ["New", "Contacted", "Proposal", "Won", "Lost"].includes(str("stage"))
  )
    await query("UPDATE leads SET stage=$2,notes=$3 WHERE id=$1", [
      id,
      str("stage"),
      str("notes").slice(0, 4000),
    ]);
  else if (op === "cancel")
    await query("UPDATE leads SET cancelled=true WHERE id=$1 AND slot>now()", [
      id,
    ]);
  else if (op === "retry")
    await query(
      "UPDATE mail SET attempts=0,next_try=now() WHERE lead=$1 AND attempts>=6 AND provider_id IS NULL",
      [id],
    );
  else if (op === "delete")
    await query(
      "DELETE FROM leads WHERE id=$1 AND (slot IS NULL OR cancelled OR slot<now())",
      [id],
    );
  else return bad("Unknown operation");
  return json({ ok: true });
}
