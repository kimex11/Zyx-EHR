export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

/**
 * Returns the Supabase credentials, or null when they are absent.
 *
 * Callers must handle null. Reading these with a non-null assertion causes
 * `createServerClient` to throw, and a throw inside middleware fails every
 * request on the deployment, public pages included.
 */
export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}
