import { NextRequest, NextResponse } from 'next/server';
import { getCurrentWorkspace } from '@/lib/workspace';

export async function GET() {
  try {
    const { supabase,user,workspaceId }=await getCurrentWorkspace();
    if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});
    if(!workspaceId)return NextResponse.json({projects:[],setupRequired:true});
    const {data,error}=await supabase.from('projects').select('*').eq('workspace_id',workspaceId).order('created_at',{ascending:false}).limit(500);
    if(error)throw error;
    return NextResponse.json({projects:data??[]});
  } catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not load projects.'},{status:500});}
}

export async function POST(request:NextRequest){
  try{
    const { supabase,user,workspaceId }=await getCurrentWorkspace();
    if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});
    if(!workspaceId)return NextResponse.json({error:'Workspace is not ready.'},{status:409});
    const body=await request.json();
    const name=typeof body.name==='string'?body.name.trim().slice(0,120):'';
    if(!name)return NextResponse.json({error:'Project name is required.'},{status:400});
    const insert={
      workspace_id:workspaceId,name,
      description:typeof body.description==='string'?body.description.slice(0,2000):null,
      category:typeof body.category==='string'?body.category.slice(0,100):null,
      location:typeof body.location==='string'?body.location.slice(0,200):null,
      price:typeof body.price==='string'?body.price.slice(0,100):null,
      offers:typeof body.offers==='string'?body.offers.slice(0,1000):null,
      amenities:Array.isArray(body.amenities)?body.amenities.filter((x:unknown)=>typeof x==='string').slice(0,30):[],
      contact_name:typeof body.contact_name==='string'?body.contact_name.slice(0,120):null,
      contact_phone:typeof body.contact_phone==='string'?body.contact_phone.slice(0,30):null,
      promotional_message:typeof body.promotional_message==='string'?body.promotional_message.slice(0,2000):null,
      status:['draft','active','paused','archived'].includes(body.status)?body.status:'draft',
    };
    const {data,error}=await supabase.from('projects').insert(insert).select('*').single();
    if(error)throw error;
    await supabase.from('onboarding_progress').upsert({workspace_id:workspaceId,first_project_created:true},{onConflict:'workspace_id'});
    return NextResponse.json({project:data},{status:201});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not create project.'},{status:500});}
}
