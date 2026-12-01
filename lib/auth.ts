import { cookies } from 'next/headers';
import { createServerClient, type SetAllCookies } from '@supabase/ssr';

export async function getUser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const cookieStore = await cookies();
  const setAll: SetAllCookies = (cookiesToSet) => {
    try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch {}
  };
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll
    }
  });
  const { data } = await supabase.auth.getUser();
  return data.user;
}
