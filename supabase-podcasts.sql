create extension if not exists "pgcrypto";

create table if not exists public.podcasts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  guest text not null,
  duration text not null,
  published_at date not null default current_date,
  thumbnail_url text,
  overcast_url text,
  apple_podcast_url text,
  spotify_url text,
  amazon_music_url text,
  youtube_url text,
  description text not null,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists podcasts_public_order_idx
  on public.podcasts (is_published, published_at desc, sort_order asc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_podcasts_updated_at on public.podcasts;

create trigger set_podcasts_updated_at
before update on public.podcasts
for each row
execute function public.set_updated_at();

alter table public.podcasts enable row level security;

drop policy if exists "Published podcasts are public" on public.podcasts;
create policy "Published podcasts are public"
on public.podcasts
for select
using (is_published = true);

drop policy if exists "Admins can manage podcasts" on public.podcasts;
create policy "Admins can manage podcasts"
on public.podcasts
for all
to authenticated
using (true)
with check (true);

insert into public.podcasts
  (
    title,
    guest,
    duration,
    published_at,
    thumbnail_url,
    overcast_url,
    apple_podcast_url,
    spotify_url,
    amazon_music_url,
    youtube_url,
    description,
    is_published,
    sort_order
  )
values
  (
    'El arte de pensar despacio',
    'Marta Ríos',
    '1 h 42 min',
    '2026-03-12',
    '/images/episode-1.png',
    '#',
    '#',
    '#',
    '#',
    '#',
    'Una conversación sobre atención, profundidad y la posibilidad de recuperar un ritmo más humano para pensar.',
    true,
    10
  ),
  (
    '¿Qué perdimos con la inmediatez?',
    'Daniel Cortés',
    '2 h 05 min',
    '2026-02-26',
    '/images/episode-2.png',
    '#',
    '#',
    '#',
    '#',
    '#',
    'Una mirada pausada a la velocidad contemporánea, sus promesas y todo lo que deja fuera.',
    true,
    20
  ),
  (
    'La curiosidad como brújula',
    'Lucía Ferrer',
    '1 h 28 min',
    '2026-02-12',
    '/images/episode-3.png',
    '#',
    '#',
    '#',
    '#',
    '#',
    'Un episodio sobre preguntas fértiles, caminos laterales y formas de seguir aprendiendo.',
    true,
    30
  )
on conflict do nothing;

insert into storage.buckets (id, name, public)
values ('podcast-thumbnails', 'podcast-thumbnails', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Podcast thumbnails are public" on storage.objects;
create policy "Podcast thumbnails are public"
on storage.objects
for select
using (bucket_id = 'podcast-thumbnails');

drop policy if exists "Admins can upload podcast thumbnails" on storage.objects;
create policy "Admins can upload podcast thumbnails"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'podcast-thumbnails');

drop policy if exists "Admins can update podcast thumbnails" on storage.objects;
create policy "Admins can update podcast thumbnails"
on storage.objects
for update
to authenticated
using (bucket_id = 'podcast-thumbnails')
with check (bucket_id = 'podcast-thumbnails');

drop policy if exists "Admins can delete podcast thumbnails" on storage.objects;
create policy "Admins can delete podcast thumbnails"
on storage.objects
for delete
to authenticated
using (bucket_id = 'podcast-thumbnails');
