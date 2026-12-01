'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function LoginPage() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  async function submit(e:FormEvent){e.preventDefault();setBusy(true);setError('');try{const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;window.location.href='/dashboard';}catch(err){setError(err instanceof Error?err.message:'Login failed');}finally{setBusy(false);}}
  return <main className="authwrap"><section className="authcard"><Link className="brand" href="/">GENZ<span>.</span> WHATSAPP API</Link><span className="eyebrow">WELCOME BACK</span><h1>Sign in to your workspace</h1><p className="muted">Manage customer conversations and WhatsApp campaigns.</p><form onSubmit={submit}><div className="formrow"><label>Email address</label><input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></div><div className="formrow"><label>Password</label><input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></div>{error&&<p className="error">{error}</p>}<button className="btn full" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form><p className="authfoot"><Link href="/forgot-password">Forgot password?</Link></p><p className="authfoot">New to GENZ? <Link href="/signup">Create an account</Link></p><p className="authnote">Supabase must be configured in .env.local before authentication can work.</p></section></main>;
}
