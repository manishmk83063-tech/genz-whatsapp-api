'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function ResetPasswordPage() {
  const [password,setPassword]=useState('');
  const [confirm,setConfirm]=useState('');
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  async function submit(event:FormEvent){event.preventDefault();setError('');setMessage('');if(password.length<8){setError('Password must be at least 8 characters.');return;}if(password!==confirm){setError('Passwords do not match.');return;}setBusy(true);try{const supabase=createSupabaseBrowserClient();const {error}=await supabase.auth.updateUser({password});if(error)throw error;setMessage('Password updated. You can now sign in.');setPassword('');setConfirm('');}catch(e){setError(e instanceof Error?e.message:'Could not update password.');}finally{setBusy(false);}}
  return <main className="authwrap"><section className="authcard"><Link className="brand" href="/">GENZ<span>.</span> WHATSAPP API</Link><span className="eyebrow">NEW PASSWORD</span><h1>Choose a new password</h1><form onSubmit={submit}><div className="formrow"><label>New password</label><input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></div><div className="formrow"><label>Confirm password</label><input type="password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></div>{error&&<p className="error">{error}</p>}{message&&<p className="notice">{message}</p>}<button className="btn full" disabled={busy}>{busy?'Updating…':'Update password'}</button></form><p className="authfoot"><Link href="/login">Back to sign in</Link></p></section></main>;
}
