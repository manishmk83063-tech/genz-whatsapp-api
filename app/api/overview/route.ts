import { NextResponse } from 'next/server';
import { getCurrentWorkspace } from '@/lib/workspace';
export async function GET(){
  try{const {supabase,user,workspaceId}=await getCurrentWorkspace();if(!user)return NextResponse.json({error:'Sign in required.'},{status:401});if(!workspaceId)return NextResponse.json({contacts:0,campaigns:0,messages:0,connectedNumbers:0,setupRequired:true});
    const [contacts,campaigns,messages,accounts]=await Promise.all([
      supabase.from('contacts').select('id',{count:'exact',head:true}).eq('workspace_id',workspaceId),
      supabase.from('campaigns').select('id',{count:'exact',head:true}).eq('workspace_id',workspaceId),
      supabase.from('messages').select('id',{count:'exact',head:true}).eq('workspace_id',workspaceId),
      supabase.from('whatsapp_accounts').select('id',{count:'exact',head:true}).eq('workspace_id',workspaceId).eq('connection_status','connected'),
    ]);
    for(const result of [contacts,campaigns,messages,accounts])if(result.error)throw result.error;
    return NextResponse.json({contacts:contacts.count??0,campaigns:campaigns.count??0,messages:messages.count??0,connectedNumbers:accounts.count??0});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:'Could not load overview.'},{status:500});}
}
