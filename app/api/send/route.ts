import { NextRequest,NextResponse } from 'next/server';
import { sendTemplateMessage } from '@/lib/meta';
export async function POST(req:NextRequest){
  // Starter guard: this endpoint only supports a platform-owned test sender.
  // Do not use for customer accounts until authenticated tenant ownership,
  // opt-in checks, rate limits, audit logging and encrypted token storage exist.
  if(process.env.NODE_ENV==='production' && process.env.ENABLE_UNSAFE_TEST_SENDER!=='true') return NextResponse.json({error:'Sending is disabled until tenant authorization and compliance controls are implemented.'},{status:403});
  const body=await req.json().catch(()=>null);if(!body||typeof body.to!=='string'||typeof body.templateName!=='string')return NextResponse.json({error:'Provide to and templateName.'},{status:400});
  const phoneNumberId=process.env.META_PHONE_NUMBER_ID;const accessToken=process.env.META_ACCESS_TOKEN;if(!phoneNumberId||!accessToken)return NextResponse.json({error:'Platform test sender credentials are not configured.'},{status:503});
  try{const result=await sendTemplateMessage({phoneNumberId,accessToken,to:body.to,templateName:body.templateName,languageCode:body.languageCode});return NextResponse.json({ok:true,result});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Meta send failed'},{status:502});}
}
