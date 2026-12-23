import { database } from "./db.js";
import { handle } from "../server/api.js";
import { receive } from "../server/delivery.js";
import { chat } from "./chat.js";
import { deliver } from "../server/mail.js";
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.hostname === "www.sitessy.in") {
      url.hostname = "sitessy.in";
      return Response.redirect(url.href, 308);
    }
    try {
      if (url.pathname === "/api/chat") return await chat(req, env);
      if (url.pathname === "/.netlify/functions/delivery")
        return await receive(req, env, database(env.DB));
      if (url.pathname === "/.netlify/functions/studio") {
        const { success } = await env.LIMIT.limit({
          key: req.headers.get("CF-Connecting-IP") || "local",
        });
        if (!success)
          return Response.json(
            { error: "Please try again in one minute." },
            { status: 429 },
          );
        return await handle(req, database(env.DB), env, (p) =>
          ctx.waitUntil(p),
        );
      }
      const res = await env.ASSETS.fetch(req);
      if (url.hostname === "sitessy.in" && !url.pathname.startsWith("/_astro/"))
        return res;
      const out = new Response(res.body, res);
      if (url.hostname !== "sitessy.in")
        out.headers.set("X-Robots-Tag", "noindex");
      if (url.pathname.startsWith("/_astro/"))
        out.headers.set("Cache-Control", "public, max-age=31536000, immutable");
      return out;
    } catch {
      return Response.json(
        {
          error:
            "The studio is temporarily unavailable. Please email sitessysol@gmail.com.",
        },
        { status: 503 },
      );
    }
  },
  async scheduled(event, env) {
    await deliver(database(env.DB), env);
  },
};
