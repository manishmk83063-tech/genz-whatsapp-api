import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req:NextRequest){
  const mode=req.nextUrl.searchParams.get('hub.mode');
  const token=req.nextUrl.searchParams.get('hub.verify_token');
  const challenge=req.nextUrl.searchParams.get('hub.challenge');
  if(mode==='subscribe'&&token&&token===process.env.META_WEBHOOK_VERIFY_TOKEN&&challenge)return new NextResponse(challenge,{status:200});
  return NextResponse.json({error:'Webhook verification failed'},{status:403});
}

export async function POST(req:NextRequest){
  const appSecret=process.env.META_APP_SECRET;
  if(!appSecret)return NextResponse.json({error:'Webhook signature verification is not configured.'},{status:503});
  const rawBody=await req.text();
  const signature=req.headers.get('x-hub-signature-256')||'';
  const expected=`sha256=${createHmac('sha256',appSecret).update(rawBody).digest('hex')}`;
  const suppliedBuffer=Buffer.from(signature);
  const expectedBuffer=Buffer.from(expected);
  if(suppliedBuffer.length!==expectedBuffer.length||!timingSafeEqual(suppliedBuffer,expectedBuffer))return NextResponse.json({error:'Invalid webhook signature.'},{status:401});
  let payload:Record<string,unknown>;
  try{payload=JSON.parse(rawBody) as Record<string,unknown>;}catch{return NextResponse.json({error:'Invalid JSON.'},{status:400});}
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!serviceKey)return NextResponse.json({received:true,persisted:false,warning:'Signature verified; Supabase service-role storage is not configured.'});
  const admin=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
  const entry=Array.isArray(payload.entry)?payload.entry as Array<Record<string,unknown>>:[];
  const changes=entry.flatMap(item=>Array.isArray(item.changes)?item.changes as Array<Record<string,unknown>>:[]);
  const rows=changes.map(change=>{
    const value=change.value&&typeof change.value==='object'?change.value as Record<string,unknown>:{};
    const metadata=value.metadata&&typeof value.metadata==='object'?value.metadata as Record<string,unknown>:{};
    return {event_key:randomUUID(),phone_number_id:typeof metadata.phone_number_id==='string'?metadata.phone_number_id:null,payload:{entry:[{id:itemId(entry),changes:[change]}]}};
  });
  if(rows.length){const {error}=await admin.from('webhook_events').insert(rows);if(error)return NextResponse.json({error:'Webhook verified but event persistence failed.'},{status:500});}
  return NextResponse.json({received:true,persisted:rows.length});
}
function itemId(entries:Array<Record<string,unknown>>){return typeof entries[0]?.id==='string'?entries[0].id:null;}
