import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import type { SetAllCookies } from '@supabase/ssr';
export async function POST(request: NextRequest) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL; const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(url&&key){const response=NextResponse.redirect(new URL('/login',request.url),303);const setAll:SetAllCookies=(items)=>items.forEach(({name,value,options})=>response.cookies.set(name,value,options));const supabase=createServerClient(url,key,{cookies:{getAll:()=>request.cookies.getAll(),setAll}});await supabase.auth.signOut();return response;}
  return NextResponse.redirect(new URL('/',request.url),303);
}
