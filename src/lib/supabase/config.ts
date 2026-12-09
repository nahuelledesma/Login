import { z } from "zod";

const supabaseConfigSchema = z
  .object({
    url: z.string().url(),
    anonKey: z.string().min(1),
  })
  .strict();

export function getSupabaseConfig() {
  const parsed = supabaseConfigSchema.safeParse({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });

  if (!parsed.success) {
    throw new Error("Supabase environment configuration is missing or invalid");
  }

  const url = new URL(parsed.data.url);
  const isLocalhost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const validProtocol =
    url.protocol === "https:" ||
    (url.protocol === "http:" && process.env.NODE_ENV !== "production" && isLocalhost);

  if (!validProtocol) {
    throw new Error("Supabase URL must use HTTPS outside local development");
  }

  return { url: url.origin, anonKey: parsed.data.anonKey };
}