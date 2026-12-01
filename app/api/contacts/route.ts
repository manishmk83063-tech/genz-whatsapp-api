import { NextRequest, NextResponse } from 'next/server';
import { getCurrentWorkspace } from '@/lib/workspace';

export async function GET() {
  try {
    const { supabase, user, workspaceId } = await getCurrentWorkspace();
    if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    if (!workspaceId) return NextResponse.json({ contacts: [], setupRequired: true });
    const { data, error } = await supabase.from('contacts').select('id,name,phone_e164,opted_in,opt_in_source,created_at').eq('workspace_id', workspaceId).order('created_at', { ascending: false }).limit(500);
    if (error) throw error;
    return NextResponse.json({ contacts: data ?? [] });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load contacts.' }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, user, workspaceId } = await getCurrentWorkspace();
    if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    if (!workspaceId) return NextResponse.json({ error: 'Workspace is not ready. Run the latest Supabase schema and sign in again.' }, { status: 409 });
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const phone = typeof body.phone_e164 === 'string' ? body.phone_e164.trim() : '';
    const optedIn = body.opted_in === true;
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) return NextResponse.json({ error: 'Enter phone in international format, e.g. +919876543210.' }, { status: 400 });
    if (!optedIn) return NextResponse.json({ error: 'Confirm that this contact has given WhatsApp opt-in before saving.' }, { status: 400 });
    const { data, error } = await supabase.from('contacts').upsert({ workspace_id: workspaceId, name: name || null, phone_e164: phone, opted_in: true, opt_in_source: 'manual dashboard entry', opted_in_at: new Date().toISOString() }, { onConflict: 'workspace_id,phone_e164' }).select('id,name,phone_e164,opted_in,opt_in_source,created_at').single();
    if (error) throw error;
    return NextResponse.json({ contact: data }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not save contact.' }, { status: 500 }); }
}

export async function DELETE(request: NextRequest) {
  try {
    const { supabase, user, workspaceId } = await getCurrentWorkspace();
    if (!user) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
    if (!workspaceId) return NextResponse.json({ error: 'Workspace is not ready.' }, { status: 409 });
    const id = request.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Contact id is required.' }, { status: 400 });
    const { error } = await supabase.from('contacts').delete().eq('id', id).eq('workspace_id', workspaceId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not delete contact.' }, { status: 500 }); }
}
