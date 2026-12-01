import { NextRequest, NextResponse } from 'next/server';
import { getCurrentWorkspace } from '@/lib/workspace';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    const { supabase,user,workspaceId }=await getCurrentWorkspace();
    if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});
    if(!workspaceId)return NextResponse.json({projects:[],setupRequired:true});
    const {data,error}=await supabase.from('projects').select('*').eq('workspace_id',workspaceId).order('created_at',{ascending:false}).limit(500);
    if(error)throw error;
    const projects=data??[];
    const {data:media}=await supabase.from('project_media').select('project_id,storage_path').eq('workspace_id',workspaceId).order('created_at',{ascending:false});
    const admin=getSupabaseAdmin();
    const mediaByProject=new Map<string,string>();
    for(const item of media??[]){
      if(mediaByProject.has(item.project_id))continue;
      const {data:signed}=await admin.storage.from('project-media').createSignedUrl(item.storage_path,3600);
      if(signed?.signedUrl)mediaByProject.set(item.project_id,signed.signedUrl);
    }
    return NextResponse.json({projects:projects.map(project=>({...project,media_url:mediaByProject.get(project.id)??null}))});
  } catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not load projects.'},{status:500});}
}

export async function POST(request:NextRequest){
  try{
    const { supabase,user,workspaceId }=await getCurrentWorkspace();
    if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});
    if(!workspaceId)return NextResponse.json({error:'Workspace is not ready.'},{status:409});
    let body:Record<string,unknown>={};
    let image:File|null=null;
    const contentType=request.headers.get('content-type')||'';
    if(contentType.includes('multipart/form-data')){
      const form=await request.formData();
      body={
        name:form.get('name'),
        description:form.get('description'),
        category:form.get('category'),
        location:form.get('location'),
        status:form.get('status'),
      };
      const uploaded=form.get('image');
      if(uploaded instanceof File)image=uploaded;
    }else{
      body=await request.json();
    }
    const name=typeof body.name==='string'?body.name.trim().slice(0,120):'';
    if(!name)return NextResponse.json({error:'Project name is required.'},{status:400});
    if(image){
      if(!['image/jpeg','image/png','image/webp'].includes(image.type))return NextResponse.json({error:'Choose a JPG, PNG or WebP image.'},{status:400});
      if(image.size>10*1024*1024)return NextResponse.json({error:'Image must be 10 MB or smaller.'},{status:400});
    }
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
      status:typeof body.status==='string'&&['draft','active','paused','archived'].includes(body.status)?body.status:'draft',
    };
    const {data,error}=await supabase.from('projects').insert(insert).select('*').single();
    if(error)throw error;
    let mediaUrl:string|null=null;
    if(image){
      const extension=image.type==='image/jpeg'?'jpg':image.type==='image/png'?'png':'webp';
      const storagePath=`${workspaceId}/${data.id}/${crypto.randomUUID()}.${extension}`;
      const admin=getSupabaseAdmin();
      const {error:uploadError}=await admin.storage.from('project-media').upload(storagePath,new Uint8Array(await image.arrayBuffer()),{contentType:image.type,upsert:false});
      if(uploadError)throw uploadError;
      const {error:mediaError}=await supabase.from('project_media').insert({project_id:data.id,workspace_id:workspaceId,storage_path:storagePath,media_type:'image'});
      if(mediaError){
        await admin.storage.from('project-media').remove([storagePath]);
        throw mediaError;
      }
      const {data:signed}=await admin.storage.from('project-media').createSignedUrl(storagePath,3600);
      mediaUrl=signed?.signedUrl??null;
    }
    await supabase.from('onboarding_progress').upsert({workspace_id:workspaceId,first_project_created:true},{onConflict:'workspace_id'});
    return NextResponse.json({project:{...data,media_url:mediaUrl}},{status:201});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not create project.'},{status:500});}
}
