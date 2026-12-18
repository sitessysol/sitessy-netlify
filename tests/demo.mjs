import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { handle } from "../server/api.js";
export const env = {
  ADMIN_TOKEN: "sitessy-local-demo-only-no-live-data",
  BOOKING_TIMES_IST: "10:00,14:00,16:00",
};
export async function database() {
  const db = new PGlite();
  await db.exec(
    await readFile(
      "netlify/database/migrations/202612180001_studio.sql",
      "utf8",
    ),
  );
  return db;
}
if (
  process.argv[1] === new URL(import.meta.url).pathname ||
  process.argv[1]?.endsWith("/demo.mjs")
) {
  const db = await database();
  createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://127.0.0.1:4380");
      if (req.headers.host !== "127.0.0.1:4380") throw Error();
      if (url.pathname === "/.netlify/functions/studio") {
        let raw = "";
        for await (const part of req) raw += part;
        const r = await handle(
          new Request(url, {
            headers: req.headers,
            method: req.method,
            body: raw || undefined,
          }),
          db,
          env,
          () => {},
        );
        res.writeHead(r.status, Object.fromEntries(r.headers));
        res.end(await r.text());
        return;
      }
      const path = resolve(
        "dist",
        "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
      );
      if (!path.startsWith(resolve("dist") + sep)) throw Error();
      const types = {
        ".html": "text/html; charset=UTF-8",
        ".css": "text/css",
        ".js": "text/javascript",
        ".woff2": "font/woff2",
        ".webp": "image/webp",
        ".svg": "image/svg+xml",
      };
      let file = await readFile(path);
      if (extname(path) === ".html")
        file = file
          .toString()
          .replace(
            "<body>",
            '<body><div style="background:#c2fa36;text-align:center;padding:6px">Local demo · Sample bookings only · No emails sent</div>',
          );
      res.writeHead(200, {
        "Content-Type": types[extname(path)] || "text/plain",
      });
      res.end(file);
    } catch (e) {
      res.writeHead(404);
      res.end("Unavailable");
    }
  }).listen(4380, "127.0.0.1", () => console.log("http://127.0.0.1:4380"));
}
