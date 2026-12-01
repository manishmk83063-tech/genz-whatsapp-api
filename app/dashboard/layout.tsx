import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function DashboardLayout({children}:{children:React.ReactNode}) {
  let user = null;
  try { const supabase = await createSupabaseServerClient(); const result = await supabase.auth.getUser(); user = result.data.user; } catch { /* Show setup path when Supabase is not configured. */ }
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!user && process.env.NEXT_PUBLIC_SUPABASE_URL && supabaseKey) redirect('/login');
  return <div className="dashboard"><aside className="sidebar"><div className="sidebrand"><Link className="brand" href="/">GENZ<span>.</span> API</Link><div className="muted" style={{fontSize:11,marginTop:6}}>BUSINESS WORKSPACE</div></div><nav><div className="sidegroup">Workspace</div><Link className="sidelink" href="/dashboard">▦ Overview</Link>  <Link className="sidelink" href="/dashboard/inbox">▣ Team Inbox</Link><Link className="sidelink" href="/dashboard/automations">⚡ Automations</Link><Link className="sidelink" href="/dashboard/projects">▦ My Projects</Link><Link className="sidelink" href="/dashboard/contacts">♙ Contacts</Link><Link className="sidelink" href="/dashboard/campaigns">◉ Campaigns</Link><div className="sidegroup">Manage</div><Link className="sidelink" href="/dashboard/settings">⚙ Settings &amp; Connect</Link><Link className="sidelink" href="/dashboard/admin">♜ Admin</Link><Link className="sidelink" href="/">↗ Public Website</Link></nav><div className="sidebarbottom"><div className="notice" style={{fontSize:12}}>Official WhatsApp Business Platform integration. Meta approval and credentials are required for live messaging.</div><form action="/api/auth/signout" method="post"><button className="btn secondary full" type="submit">Sign out</button></form></div></aside><main className="dashmain">{children}</main></div>;
}
