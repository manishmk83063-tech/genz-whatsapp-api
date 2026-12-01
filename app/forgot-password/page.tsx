'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function ForgotPasswordPage() {
  const [email,setEmail]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  async function submit(event:FormEvent){event.preventDefault();setBusy(true);setError('');setMessage('');try{const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/auth/callback?next=/reset-password`});if(error)throw error;setMessage('If that email is registered, a password reset link has been sent.');}catch(e){setError(e instanceof Error?e.message:'Could not send reset email.');}finally{setBusy(false);}}
  return <main className="authwrap"><section className="authcard"><Link className="brand" href="/">GENZ<span>.</span> WHATSAPP API</Link><span className="eyebrow">ACCOUNT RECOVERY</span><h1>Reset your password</h1><p className="muted">Enter the email address used to create your workspace.</p><form onSubmit={submit}><div className="formrow"><label>Email address</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></div>{error&&<p className="error">{error}</p>}{message&&<p className="notice">{message}</p>}<button className="btn full" disabled={busy}>{busy?'Sending…':'Send reset link'}</button></form><p className="authfoot"><Link href="/login">Back to sign in</Link></p></section></main>;
}
