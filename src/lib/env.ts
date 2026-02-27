import path from "path";

export function getDatabasePath() {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) return configured;
  if (process.env.VERCEL) return path.join("/tmp", "electromart.db");
  return path.join(process.cwd(), "electromart.db");
}
