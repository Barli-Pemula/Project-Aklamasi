alter table public.destinations
  add column if not exists photo_gallery text[] not null default '{}';
