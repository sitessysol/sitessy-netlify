import { Resend } from "resend";
export async function deliver(db, env, transport) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return;
  const mail = transport ?? new Resend(env.RESEND_API_KEY).emails;
  const inbox = "sitessysol@gmail.com";
  const { rows } = db.claimMail
    ? await db.claimMail()
    : await db.query(`WITH batch AS (
 SELECT id FROM mail WHERE provider_id IS NULL AND attempts<6 AND next_try<=now()
 ORDER BY id LIMIT 8 FOR UPDATE SKIP LOCKED)
 UPDATE mail m SET attempts=attempts+1,next_try=now()+interval '5 minutes'*power(2,attempts)
 FROM batch,leads l WHERE m.id=batch.id AND m.lead=l.id
 RETURNING m.id,m.kind,l.name,l.email,l.message,l.service,l.slot,l.id AS ref`);
  // Pace requests to avoid bursting the mail provider.
  for (const row of rows) {
    const team = row.kind === "team",
      cancel = row.kind === "cancel";
    const time = row.slot
      ? "\nPhone consultation (30 minutes) — " +
        new Date(row.slot).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        }) +
        " IST. Please call +91 6369714360 at this time."
      : "";
    const ref = row.ref.slice(0, 8);
    const subject = team
      ? "New Sitessy inquiry"
      : cancel
        ? "Consultation cancelled"
        : row.slot
          ? "Consultation booked"
          : "We received your project brief";
    const text = team
      ? [row.name, row.email, row.service, row.message, time].join("\n")
      : (cancel
          ? "Your Sitessy consultation has been cancelled."
          : "Thanks for contacting Sitessy. We received your request." + time) +
        "\n\nReply to this email for changes or questions.\nSitessy";
    try {
      const { data, error } = await mail.send(
        {
          from: env.MAIL_FROM,
          to: team ? inbox : row.email,
          replyTo: team ? row.email : inbox,
          subject: subject + " · " + ref,
          text,
        },
        { idempotencyKey: row.ref + "-" + row.kind },
      );
      if (!error && data?.id)
        await db.query("UPDATE mail SET provider_id=$1 WHERE id=$2", [
          data.id,
          row.id,
        ]);
    } catch {
      /* The row remains pending for scheduled retry. */
    }
    if (row !== rows.at(-1)) await new Promise((r) => setTimeout(r, 550));
  }
}
