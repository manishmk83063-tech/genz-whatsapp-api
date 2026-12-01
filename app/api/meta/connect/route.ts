import { NextRequest, NextResponse } from 'next/server';
import { getCurrentWorkspace } from '@/lib/workspace';
import { encryptSecret } from '@/lib/crypto';

export async function GET() {
  try {
    const { supabase,user,workspaceId }=await getCurrentWorkspace();
    if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});
    if(!workspaceId)return NextResponse.json({configured:false,connected:false,setupRequired:true});
    const {data,error}=await supabase.from('whatsapp_accounts').select('id,waba_id,phone_number_id,display_phone_number,business_name,connection_status,token_expires_at,created_at').eq('workspace_id',workspaceId).limit(1).maybeSingle();
    if(error)throw error;
    return NextResponse.json({
      configured:Boolean(process.env.META_APP_ID&&process.env.META_APP_SECRET&&process.env.META_CONFIG_ID&&process.env.META_TOKEN_ENCRYPTION_KEY),
      connected:data?.connection_status==='connected',
      account:data??null,
    });
  } catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not load connection.'},{status:500});}
}

export async function POST(request:NextRequest){
  try{
    const {supabase,user,workspaceId}=await getCurrentWorkspace();
    if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});
    if(!workspaceId)return NextResponse.json({error:'Workspace is not ready.'},{status:409});
    const appId=process.env.META_APP_ID;const appSecret=process.env.META_APP_SECRET;
    if(!appId||!appSecret)return NextResponse.json({error:'Meta App ID and App Secret are not configured.'},{status:503});
    const body=await request.json();
    const code=typeof body.code==='string'?body.code.trim():'';
    const wabaId=typeof body.waba_id==='string'?body.waba_id.trim():null;
    const phoneNumberId=typeof body.phone_number_id==='string'?body.phone_number_id.trim():null;
    if(!code||!wabaId||!phoneNumberId)return NextResponse.json({error:'Meta signup code, WABA ID and phone number ID are required.'},{status:400});
    const redirectUri=typeof body.redirect_uri==='string'?body.redirect_uri:'';
    const version=process.env.META_GRAPH_API_VERSION||'v23.0';
    const params=new URLSearchParams({client_id:appId,client_secret:appSecret,code,redirect_uri:redirectUri});
    const tokenResponse=await fetch(`https://graph.facebook.com/${version}/oauth/access_token?${params}`,{cache:'no-store'});
    const tokenData=await tokenResponse.json() as {access_token?:string;expires_in?:number;error?:{message?:string}};
    if(!tokenResponse.ok||!tokenData.access_token)return NextResponse.json({error:tokenData.error?.message||'Meta could not exchange the signup code.'},{status:502});
    let displayPhoneNumber:string|null=null;let businessName:string|null=null;
    const phoneResponse=await fetch(`https://graph.facebook.com/${version}/${phoneNumberId}?fields=display_phone_number,verified_name&access_token=${encodeURIComponent(tokenData.access_token)}`,{cache:'no-store'});
    if(phoneResponse.ok){const phoneData=await phoneResponse.json() as {display_phone_number?:string;verified_name?:string};displayPhoneNumber=phoneData.display_phone_number??null;businessName=phoneData.verified_name??null;}
    const cipher=encryptSecret(tokenData.access_token);
    const expiresAt=tokenData.expires_in?new Date(Date.now()+tokenData.expires_in*1000).toISOString():null;
    const {data,error}=await supabase.from('whatsapp_accounts').upsert({
      workspace_id:workspaceId,waba_id:wabaId,phone_number_id:phoneNumberId,
      display_phone_number:displayPhoneNumber,business_name:businessName,
      connection_status:'connected',token_ciphertext:cipher,token_expires_at:expiresAt,
    },{onConflict:'phone_number_id'}).select('id,waba_id,phone_number_id,display_phone_number,business_name,connection_status').single();
    if(error)throw error;
    await supabase.from('onboarding_progress').upsert({workspace_id:workspaceId,whatsapp_connected:true},{onConflict:'workspace_id'});
    return NextResponse.json({account:data},{status:201});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not connect WhatsApp.'},{status:500});}
}
