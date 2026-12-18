import { getDatabase } from "@netlify/database";
import { handle } from "../../server/api.js";
export default async (req, context) => {
  try {
    return await handle(req, getDatabase().pool, process.env, (p) =>
      context.waitUntil(p),
    );
  } catch {
    return Response.json(
      {
        error:
          "The studio is temporarily unavailable. Please email sitessysol@gmail.com.",
      },
      { status: 503 },
    );
  }
};
export const config = {
  rateLimit: {
    action: "rate_limit",
    aggregateBy: "ip",
    windowLimit: 15,
    windowSize: 60,
  },
};
