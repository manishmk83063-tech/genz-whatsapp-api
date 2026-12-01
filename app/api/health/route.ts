import { NextResponse } from 'next/server';
export async function GET(){
  return NextResponse.json({
    ok:true,
    app:'GENZ WhatsApp API',
    stage:'foundation',
    supabaseConfigured:Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)),
    webhookConfigured:Boolean(process.env.META_APP_SECRET&&process.env.META_WEBHOOK_VERIFY_TOKEN),
    metaAppConfigured:Boolean(process.env.META_APP_ID&&process.env.META_APP_SECRET),
  });
}
