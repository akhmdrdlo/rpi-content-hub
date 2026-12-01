-- Tambahan field detail kartu ide: deskripsi konsep, naskah lengkap, dan format skit 1 orang.
alter table content_items
  add column if not exists description text default '',
  add column if not exists full_script text default '',
  add column if not exists skit_format text default '';
