import { createClient, type User } from "npm:@supabase/supabase-js@2";

/** Service-role client — bypasses RLS. Never expose this key to a browser. */
// SUPABASE_SERVICE_ROLE_KEY is injected by Supabase. If legacy keys are disabled on the project,
// set a SERVICE_KEY secret to the new sb_secret_… key instead.
export const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SERVICE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** The signed-in user behind the request's `Authorization: Bearer <jwt>`, or null. */
export async function getUser(req: Request): Promise<User | null> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  return error ? null : data.user;
}
