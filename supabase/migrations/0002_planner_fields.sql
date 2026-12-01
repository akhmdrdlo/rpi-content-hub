-- Penyesuaian kolom untuk mendukung seluruh field Web Planner & Viral Radar di Vercel + Supabase.
alter table content_items
  add column if not exists campaign_tag text,
  add column if not exists asset_paths text[] not null default '{}',
  add column if not exists source_url text default '',
  add column if not exists source_start text default '',
  add column if not exists source_end text default '',
  add column if not exists source_file text default '',
  add column if not exists speaker text default '',
  add column if not exists source text not null default 'manual' check (source in ('manual','ai','remix'));

alter table viral_videos
  add column if not exists notes text default '',
  add column if not exists why_it_works text,
  add column if not exists remix_angles text[];

create table if not exists dalil_bank (
  id text primary key,
  category text[] not null default '{}',
  source text not null,
  arabic text,
  translation_id text not null,
  verified boolean not null default false,
  verified_by text,
  note text
);

alter table dalil_bank enable row level security;
create policy "team read dalil" on dalil_bank for select to authenticated using (true);
create policy "team write dalil" on dalil_bank for insert to authenticated with check (true);
create policy "team update dalil" on dalil_bank for update to authenticated using (true);
