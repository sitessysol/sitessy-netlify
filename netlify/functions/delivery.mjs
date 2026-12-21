import { getDatabase } from "@netlify/database";
import { receive } from "../../server/delivery.js";
export { receive };
export default async (req) => receive(req, process.env, getDatabase().pool);
