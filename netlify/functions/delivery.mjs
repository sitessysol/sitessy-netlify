import { Resend } from "resend";
import { getDatabase } from "@netlify/database";
export async function receive(req, env, db) {
  if (
    req.method !== "POST" ||
    !env.RESEND_WEBHOOK_SECRET ||
    !env.RESEND_API_KEY
  )
    return new Response(null, { status: 403 });
  let event;
  try {
    const headers = Object.fromEntries(
      ["id", "timestamp", "signature"].map((k) => [
        k,
        req.headers.get("svix-" + k),
      ]),
    );
    event = new Resend(env.RESEND_API_KEY).webhooks.verify({
      payload: await req.text(),
      headers,
      webhookSecret: env.RESEND_WEBHOOK_SECRET,
    });
  } catch {
    return new Response(null, { status: 401 });
  }
  if (
    [
      "email.delivered",
      "email.delivery_delayed",
      "email.bounced",
      "email.failed",
      "email.complained",
      "email.suppressed",
    ].includes(event.type) &&
    event.data.email_id
  ) {
    const result = await db.query(
      `UPDATE mail SET delivery=$1,delivery_time=$2 WHERE provider_id=$3 AND (delivery_time IS NULL OR delivery_time<$2)`,
      [event.type.slice(6), event.created_at, event.data.email_id],
    );
    // A fast notification may arrive before the API response has saved the provider ID.
    if (!result.rowCount && Date.now() - Date.parse(event.created_at) < 60000)
      return new Response(null, { status: 503 });
  }
  return new Response(null, { status: 204 });
}
export default async (req) => receive(req, process.env, getDatabase().pool);
