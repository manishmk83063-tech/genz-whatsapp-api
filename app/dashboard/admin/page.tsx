import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
export default async function AdminPage(){
  let email:string|null=null;
  try{const supabase=await createSupabaseServerClient();const {data}=await supabase.auth.getUser();email=data.user?.email??null;}catch{}
  const allowed=(process.env.GENZ_ADMIN_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  if(!email)redirect('/login');
  if(!allowed.includes(email.toLowerCase()))redirect('/dashboard');
  return <><div className="dashhead"><div><h1>Platform administration</h1><div className="muted">Restricted GENZ operator workspace.</div></div><span className="pill">ADMIN ACCESS</span></div><div className="notice">Signed in as {email}. Admin access is controlled by the server-only GENZ_ADMIN_EMAILS environment variable.</div><div className="cards"><section className="panel"><h3>Tenant management</h3><p className="muted">Workspace directory and support tools are the next admin milestone.</p></section><section className="panel"><h3>Usage and billing</h3><p className="muted">Subscription checkout and metered usage are not enabled yet.</p></section><section className="panel"><h3>Platform health</h3><p className="muted">Use the health endpoint to confirm configured services.</p><a className="btn secondary" href="/api/health">Check health →</a></section></div></>;
}
