-- RPI Content Engine: initial schema
create type pipeline_type as enum ('TYPE_A_CLIPPER','TYPE_B_MOTION_DONASI','TYPE_C_VECTOR_ANIM','TYPE_D_SKITS_DOC');
create type content_status as enum ('IDEA','SCRIPTING','PRODUCTION','REVIEW','READY_TO_RENDER','SCHEDULED','PUBLISHED');
create type team_role as enum ('admin','content_manager','video_editor');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role team_role not null default 'video_editor'
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  tag text unique not null,
  name text not null,
  pillar text not null check (pillar in ('fundraising','dakwah')),
  tone text,
  rules jsonb not null default '{}',          -- phases, cadence, tiers (lihat shared/data/campaigns.json)
  starts_on date,
  ends_on date,
  created_at timestamptz not null default now()
);

create table content_items (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references campaigns on delete set null,
  title text not null,
  pipeline pipeline_type not null,
  status content_status not null default 'IDEA',
  publish_at timestamptz,
  locked boolean not null default false,       -- AI auto-plan tidak boleh menimpa
  hook_3sec text,
  script jsonb,                                -- script_scenes
  caption text,
  reference_video_id uuid,
  dalil_id text,                               -- id dari dalil-bank.json
  dalil_checked boolean not null default false,
  dignified_checked boolean not null default false,
  created_by uuid references profiles,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ready_needs_checks check (
    status not in ('READY_TO_RENDER','SCHEDULED','PUBLISHED') or (dalil_checked and dignified_checked)
  )
);
create index on content_items (publish_at);
create index on content_items (status);

create table viral_videos (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('instagram','tiktok','youtube')),
  account text,
  url text unique not null,
  views bigint,
  caption text,
  transcript text,
  hook_visual text,
  hook_text text,
  pacing text,
  scraped_at timestamptz not null default now()
);
alter table content_items
  add constraint content_items_reference_fk foreign key (reference_video_id) references viral_videos on delete set null;

create table assets (
  id uuid primary key default gen_random_uuid(),
  path text unique not null,                   -- relatif ke apps/video-studio/public
  kind text not null check (kind in ('image','video','audio')),
  tags text[] not null default '{}'
);
create index on assets using gin (tags);

create table cta_bank (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('cta','hashtag','bank_info')),
  body text not null
);

-- RLS: semua anggota tim yang login boleh baca/tulis; hapus hanya admin.
do $$
declare t text;
begin
  foreach t in array array['profiles','campaigns','content_items','viral_videos','assets','cta_bank'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "team read" on %I for select to authenticated using (true)', t);
  end loop;
  foreach t in array array['campaigns','content_items','viral_videos','assets','cta_bank'] loop
    execute format('create policy "team write" on %I for insert to authenticated with check (true)', t);
    execute format('create policy "team update" on %I for update to authenticated using (true)', t);
    execute format($p$create policy "admin delete" on %I for delete to authenticated
      using (exists (select 1 from profiles where id = (select auth.uid()) and role = 'admin'))$p$, t);
  end loop;
end $$;
create policy "own profile update" on profiles for update to authenticated using (id = (select auth.uid()));
