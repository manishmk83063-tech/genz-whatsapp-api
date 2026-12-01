import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { SetAllCookies } from '@supabase/ssr';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const next = request.nextUrl.searchParams.get('next') || '/dashboard';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (code && process.env.NEXT_PUBLIC_SUPABASE_URL && key) {
    const response = NextResponse.redirect(new URL(safeNext, request.url));
    const setAll: SetAllCookies = (items) => items.forEach(({name,value,options}) => response.cookies.set(name,value,options));
    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, key, {
      cookies: { getAll: () => request.cookies.getAll(), setAll },
    });
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return response;
  }
  return NextResponse.redirect(new URL('/login?error=confirmation_failed', request.url));
}
