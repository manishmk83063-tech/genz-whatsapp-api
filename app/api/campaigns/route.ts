import { NextRequest, NextResponse } from 'next/server';
import { getCurrentWorkspace } from '@/lib/workspace';

export async function GET() {
  try { const {supabase,user,workspaceId}=await getCurrentWorkspace(); if(!user)return NextResponse.json({error:'Sign in required.'},{status:401}); if(!workspaceId)return NextResponse.json({campaigns:[],setupRequired:true}); const {data,error}=await supabase.from('campaigns').select('id,name,template_name,language_code,status,created_at').eq('workspace_id',workspaceId).order('created_at',{ascending:false});if(error)throw error;return NextResponse.json({campaigns:data??[]}); }
  catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not load campaigns.'},{status:500});}
}
export async function POST(request:NextRequest) {
  try { const {supabase,user,workspaceId}=await getCurrentWorkspace();if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});if(!workspaceId)return NextResponse.json({error:'Workspace is not ready. Run the latest Supabase schema.'},{status:409});const body=await request.json();const name=typeof body.name==='string'?body.name.trim().slice(0,100):'';const template=typeof body.template_name==='string'?body.template_name.trim().slice(0,100):'';const language=typeof body.language_code==='string'?body.language_code.trim().slice(0,20):'en_US';if(!name||!template)return NextResponse.json({error:'Campaign name and approved template name are required.'},{status:400});const {data,error}=await supabase.from('campaigns').insert({workspace_id:workspaceId,name,template_name:template,language_code:language,status:'draft'}).select('id,name,template_name,language_code,status,created_at').single();if(error)throw error;return NextResponse.json({campaign:data},{status:201}); }
  catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not create campaign.'},{status:500});}
}
