import { database, env } from "./demo.mjs";
import { handle, times } from "../server/api.js";
import { deliver } from "../server/mail.js";
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { database as cloudflare } from "../cloudflare/db.js";
function sqlite() {
  const db = new DatabaseSync(":memory:");
  db.exec(
    readFileSync(
      new URL("../cloudflare/migrations/0001_studio.sql", import.meta.url),
      "utf8",
    ),
  );
  return {
    ...cloudflare({
      prepare(sql) {
        const stmt = db.prepare(sql);
        return {
          bind(...params) {
            return {
              all: () => ({
                results: stmt.all(...params),
                meta: { changes: 1 },
              }),
            };
          },
          all: () => ({ results: stmt.all() }),
        };
      },
    }),
    close: () => db.close(),
  };
}
for (const engine of [database, sqlite])
  test(
    engine.name +
      " lead, booking conflict, CMS, notifications and cancellation",
    async () => {
      const db = await engine();
      const run = async (op, data, token = env.ADMIN_TOKEN) =>
        handle(
          new Request("https://example.org/?op=" + op, {
            method: data ? "POST" : "GET",
            headers: {
              "content-type": "application/json",
              authorization: "Bearer " + token,
            },
            body: JSON.stringify(data),
          }),
          db,
          env,
          () => {},
        );
      const lead = {
        name: "QA",
        message: "test",
        email: "qa@example.org",
        service: "Help me decide",
        slot: times(env)[0],
        id: crypto.randomUUID(),
      };
      assert.equal((await run("dashboard", {}, "wrong")).status, 401);
      assert.equal(
        (await run("inquire", { ...lead, email: "bad" })).status,
        400,
      );
      assert.equal((await run("inquire", lead)).status, 200);
      assert.equal((await run("inquire", lead)).status, 200);
      assert.equal(
        (await run("inquire", { ...lead, id: crypto.randomUUID() })).status,
        409,
      );
      assert.equal(
        (await run("inquire", { ...lead, id: crypto.randomUUID(), slot: "" }))
          .status,
        200,
      );
      const sent = [];
      const send = () =>
        deliver(
          db,
          { MAIL_FROM: "test", RESEND_API_KEY: "test" },
          {
            send: async (msg) => {
              sent.push(msg);
              return sent.length === 1
                ? { error: true }
                : { data: { id: "mock" } };
            },
          },
        );
      await send();
      await db.query("update mail set next_try=now()");
      await send();
      assert.equal(sent.length, 5);
      assert.equal(sent[0].to, "sitessysol@gmail.com");
      assert.equal(sent[1].to, lead.email);
      await run("publish", { key: "Studio", body: "Updated" });
      const read = async () => (await run("public")).json();
      assert.equal((await read()).content.Studio, "Updated");
      assert(!(await read()).slots.includes(lead.slot));
      await run("edit", { id: lead.id, stage: "Won", notes: "private" });
      assert(!JSON.stringify(await read()).includes("private"));
      assert(
        (await (await run("dashboard", {})).json()).leads.some(
          (l) => l.stage === "Won",
        ),
      );
      await run("cancel", { id: lead.id });
      assert((await read()).slots.includes(lead.slot));
      await send();
      assert.match(sent.at(-1).subject, /cancelled/);
      await db.close();
    },
  );
import { receive } from "../netlify/functions/delivery.mjs";
import { createHmac } from "node:crypto";
test("delivery updates require signed events", async () => {
  const timestamp = String(Math.floor(Date.now() / 1000)),
    id = "evt_1",
    secret = "secret_example";
  const payload = JSON.stringify({
    type: "email.delivered",
    created_at: new Date().toISOString(),
    data: { email_id: "msg" },
  });
  const signature = createHmac("sha256", secret)
    .update([id, timestamp, payload].join("."))
    .digest("base64");
  const config = {
    RESEND_API_KEY: "test",
    RESEND_WEBHOOK_SECRET: "whsec_" + Buffer.from(secret).toString("base64"),
  };
  let values;
  const send = (sig) =>
    receive(
      new Request("https://example.org", {
        method: "POST",
        body: payload,
        headers: {
          "svix-id": id,
          "svix-timestamp": timestamp,
          "svix-signature": "v1," + sig,
        },
      }),
      config,
      {
        query: async (q, args) => {
          values = args;
          return { rowCount: 1 };
        },
      },
    );
  assert.equal((await send("invalid")).status, 401);
  assert.equal((await send(signature)).status, 204);
  assert.equal(values[0], "delivered");
});

test("weekday calls run every half hour from 09:00 to 22:00 IST", () => {
  const slots = times({}).map((t) =>
    new Date(Date.parse(t) + 19800000).toISOString(),
  );
  const day = slots.at(-1).slice(0, 10);
  const starts = slots
    .filter((t) => t.startsWith(day))
    .map((t) => t.slice(11, 16));
  assert.equal(starts.length, 27);
  assert.deepEqual(starts.slice(0, 2), ["09:00", "09:30"]);
  assert.equal(starts.at(-1), "22:00");
  assert(slots.every((t) => ![0, 6].includes(new Date(t).getUTCDay())));
  assert.deepEqual(times({ BOOKING_TIMES_IST: "" }), []);
});
