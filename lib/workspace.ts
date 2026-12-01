import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function getCurrentWorkspace() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return { supabase, user: null, workspaceId: null };
  const { data, error } = await supabase.from('workspace_members').select('workspace_id').eq('user_id', user.id).limit(1).maybeSingle();
  if (error) throw new Error(`Workspace lookup failed: ${error.message}`);
  return { supabase, user, workspaceId: data?.workspace_id ?? null };
}
