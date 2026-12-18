import { getDatabase } from "@netlify/database";
import { deliver } from "../../server/mail.js";
export default async () => {
  await deliver(getDatabase().pool, process.env);
};
export const config = { schedule: "*/5 * * * *" };
