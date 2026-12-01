-- GENZ WhatsApp API: multi-tenant foundation. Run in Supabase SQL Editor.
-- Never expose service-role keys or Meta access tokens to the browser.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'client' check (role in ('owner','admin','client','agent')),
  created_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'client' check (role in ('owner','admin','agent','client')),
  created_at timestamptz not null default now(),
  primary key (workspace_id,user_id)
);

create table if not exists public.whatsapp_accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  waba_id text,
  phone_number_id text,
  display_phone_number text,
  business_name text,
  connection_status text not null default 'pending' check (connection_status in ('pending','connected','disconnected','error')),
  token_ciphertext text,
  token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique(phone_number_id)
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  phone_e164 text not null,
  name text,
  opted_in boolean not null default false,
  opt_in_source text,
  opted_in_at timestamptz,
  opted_out_at timestamptz,
  created_at timestamptz not null default now(),
  unique(workspace_id,phone_e164)
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  template_name text not null,
  language_code text not null default 'en_US',
  status text not null default 'draft' check(status in ('draft','scheduled','sending','paused','completed','failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  campaign_id uuid references public.campaigns(id) on delete set null,
  meta_message_id text,
  direction text not null check(direction in ('inbound','outbound')),
  message_type text,
  status text,
  body text,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_key text unique,
  phone_number_id text,
  payload jsonb not null,
  received_at timestamptz not null default now()
);

create index if not exists workspace_members_user_idx on public.workspace_members(user_id);
create index if not exists contacts_workspace_created_idx on public.contacts(workspace_id,created_at desc);
create index if not exists messages_workspace_created_idx on public.messages(workspace_id,created_at desc);
create index if not exists campaigns_workspace_created_idx on public.campaigns(workspace_id,created_at desc);

-- Additional SaaS modules
create table if not exists public.onboarding_progress (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  whatsapp_connected boolean not null default false,
  automation_configured boolean not null default false,
  first_project_created boolean not null default false,
  dashboard_opened boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  description text,
  category text,
  location text,
  price text,
  offers text,
  amenities text[],
  contact_name text,
  contact_phone text,
  promotional_message text,
  status text not null default 'draft' check(status in ('draft','active','paused','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  storage_path text not null,
  media_type text not null check(media_type in ('image','video')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_groups (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique(workspace_id,name)
);

create table if not exists public.contact_group_members (
  group_id uuid not null references public.contact_groups(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  primary key(group_id,contact_id)
);

create table if not exists public.automations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  type text not null check(type in ('welcome','keyword','enquiry','business_hours','follow_up')),
  enabled boolean not null default true,
  trigger_text text,
  response_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.automation_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  automation_id uuid references public.automations(id) on delete set null,
  phone_e164 text,
  event text not null,
  payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.campaign_recipients (
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  contact_id uuid not null references public.contacts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','queued','accepted','delivered','read','failed','skipped')),
  meta_message_id text,
  error_message text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  primary key(campaign_id,contact_id)
);

alter table public.contacts add column if not exists tags text[] not null default '{}';
alter table public.contacts add column if not exists opted_out_at timestamptz;
alter table public.campaigns add column if not exists project_id uuid references public.projects(id) on delete set null;
alter table public.campaigns add column if not exists group_id uuid references public.contact_groups(id) on delete set null;
alter table public.campaigns add column if not exists scheduled_at timestamptz;

create index if not exists projects_workspace_created_idx on public.projects(workspace_id,created_at desc);
create index if not exists project_media_project_idx on public.project_media(project_id);
create index if not exists automations_workspace_idx on public.automations(workspace_id,enabled);
create index if not exists automation_logs_workspace_idx on public.automation_logs(workspace_id,created_at desc);
create index if not exists campaign_recipients_campaign_idx on public.campaign_recipients(campaign_id,status);

-- Create a private workspace automatically for each new signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, auth as $$
declare
  new_workspace_id uuid;
  business_name text;
begin
  insert into public.profiles(id,full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict (id) do nothing;

  business_name := nullif(trim(coalesce(new.raw_user_meta_data->>'company_name','')), '');
  insert into public.workspaces(name,owner_id)
  values (coalesce(business_name, 'My GENZ Workspace'), new.id)
  returning id into new_workspace_id;

  insert into public.workspace_members(workspace_id,user_id,role)
  values (new_workspace_id,new.id,'owner')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_genz on auth.users;
create trigger on_auth_user_created_genz
after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_workspace_member(target uuid)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.workspace_members m where m.workspace_id=target and m.user_id=auth.uid());
$$;

alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.whatsapp_accounts enable row level security;
alter table public.contacts enable row level security;
alter table public.campaigns enable row level security;
alter table public.messages enable row level security;
alter table public.webhook_events enable row level security;
alter table public.onboarding_progress enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.contact_groups enable row level security;
alter table public.contact_group_members enable row level security;
alter table public.automations enable row level security;
alter table public.automation_logs enable row level security;
alter table public.campaign_recipients enable row level security;

-- Profiles: users may read their own profile. Role is not user-editable.
drop policy if exists "profile self read" on public.profiles;
create policy "profile self read" on public.profiles for select using (id=auth.uid());
revoke update on public.profiles from authenticated;
grant update(full_name) on public.profiles to authenticated;

-- Workspace and membership visibility is tenant-scoped.
drop policy if exists "workspace member read" on public.workspaces;
create policy "workspace member read" on public.workspaces for select using (public.is_workspace_member(id));
drop policy if exists "workspace owner create" on public.workspaces;
create policy "workspace owner create" on public.workspaces for insert with check (owner_id=auth.uid());
drop policy if exists "members read own workspace" on public.workspace_members;
create policy "members read own workspace" on public.workspace_members for select using (user_id=auth.uid() or public.is_workspace_member(workspace_id));

-- WhatsApp account metadata is visible to workspace members, but token writes stay server-only.
drop policy if exists "workspace accounts read" on public.whatsapp_accounts;
create policy "workspace accounts read" on public.whatsapp_accounts for select using (public.is_workspace_member(workspace_id));

-- Contacts: tenant-scoped CRUD.
drop policy if exists "workspace contacts read" on public.contacts;
create policy "workspace contacts read" on public.contacts for select using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace contacts insert" on public.contacts;
create policy "workspace contacts insert" on public.contacts for insert with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace contacts update" on public.contacts;
create policy "workspace contacts update" on public.contacts for update using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace contacts delete" on public.contacts;
create policy "workspace contacts delete" on public.contacts for delete using (public.is_workspace_member(workspace_id));

-- Campaign drafts: tenant-scoped CRUD. Sending is handled separately by trusted server code.
drop policy if exists "workspace campaigns read" on public.campaigns;
create policy "workspace campaigns read" on public.campaigns for select using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace campaigns insert" on public.campaigns;
create policy "workspace campaigns insert" on public.campaigns for insert with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace campaigns update" on public.campaigns;
create policy "workspace campaigns update" on public.campaigns for update using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace campaigns delete" on public.campaigns;
create policy "workspace campaigns delete" on public.campaigns for delete using (public.is_workspace_member(workspace_id));

-- Messages are readable by workspace members. Inbound/outbound writes are server-only.
drop policy if exists "workspace messages read" on public.messages;
create policy "workspace messages read" on public.messages for select using (public.is_workspace_member(workspace_id));
-- No client policies for webhook_events: service role only.

-- Onboarding, projects and project media
drop policy if exists "workspace onboarding" on public.onboarding_progress;
create policy "workspace onboarding" on public.onboarding_progress for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace projects read" on public.projects;
create policy "workspace projects read" on public.projects for select using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace projects insert" on public.projects;
create policy "workspace projects insert" on public.projects for insert with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace projects update" on public.projects;
create policy "workspace projects update" on public.projects for update using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace projects delete" on public.projects;
create policy "workspace projects delete" on public.projects for delete using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace project media" on public.project_media;
create policy "workspace project media" on public.project_media for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));

-- Contact groups and membership
drop policy if exists "workspace contact groups" on public.contact_groups;
create policy "workspace contact groups" on public.contact_groups for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace contact group members" on public.contact_group_members;
create policy "workspace contact group members" on public.contact_group_members for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));

-- Automation configuration and activity
drop policy if exists "workspace automations" on public.automations;
create policy "workspace automations" on public.automations for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));
drop policy if exists "workspace automation logs read" on public.automation_logs;
create policy "workspace automation logs read" on public.automation_logs for select using (public.is_workspace_member(workspace_id));
drop policy if exists "workspace automation logs insert" on public.automation_logs;
create policy "workspace automation logs insert" on public.automation_logs for insert with check (public.is_workspace_member(workspace_id));

-- Campaign recipient state
drop policy if exists "workspace campaign recipients" on public.campaign_recipients;
create policy "workspace campaign recipients" on public.campaign_recipients for all using (public.is_workspace_member(workspace_id)) with check (public.is_workspace_member(workspace_id));

-- Private project/media bucket. Files are addressed by the workspace id prefix.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('project-media','project-media',false,10485760,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public=false;

drop policy if exists "project media tenant read" on storage.objects;
create policy "project media tenant read" on storage.objects for select to authenticated
using (bucket_id='project-media' and (storage.foldername(name))[1] in (
  select workspace_id::text from public.workspace_members where user_id=auth.uid()
));
drop policy if exists "project media tenant insert" on storage.objects;
create policy "project media tenant insert" on storage.objects for insert to authenticated
with check (bucket_id='project-media' and (storage.foldername(name))[1] in (
  select workspace_id::text from public.workspace_members where user_id=auth.uid()
));
drop policy if exists "project media tenant delete" on storage.objects;
create policy "project media tenant delete" on storage.objects for delete to authenticated
using (bucket_id='project-media' and (storage.foldername(name))[1] in (
  select workspace_id::text from public.workspace_members where user_id=auth.uid()
));
