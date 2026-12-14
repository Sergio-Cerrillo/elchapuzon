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
grant select on public.podcasts to anon, authenticated;
grant select, insert, update, delete on public.podcasts to service_role;

-- El identificador fijo permite aplicar este archivo varias veces y conservar las ediciones.
insert into public.podcasts (
  id, title, guest, duration, thumbnail_url, apple_podcast_url, spotify_url,
  amazon_music_url, youtube_url, description, is_published
)
select
  '488271c7-a1ce-47b6-9171-0abf181dd36f'::uuid,
  'Sin miedo al cambio, con curiosidad',
  'Sergio Cerrillo',
  '',
  '/images/landing/featured.jpeg',
  'https://podcasts.apple.com/es/podcast/el-chapuz%C3%B3n/id1674137467',
  'https://open.spotify.com/show/3j3doMucHRbjN0Tur38XQl',
  'https://music.amazon.es/podcasts/3538e3b5-1b7f-42db-8005-a379a4826c4c/el-chapuzn',
  'https://www.youtube.com/@elchapuzonpodcast',
  'Del código a la inteligencia artificial. Las decisiones que llevaron a Sergio a apostar por la IA y el vibe coding, y por qué no hace falta ser experto para empezar a aprovecharla.',
  true
where not exists (
  select 1 from public.podcasts
  where lower(title) = lower('Sin miedo al cambio, con curiosidad')
    and lower(guest) = lower('Sergio Cerrillo')
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('podcast-thumbnails', 'podcast-thumbnails', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Podcast thumbnails are public" on storage.objects;
create policy "Podcast thumbnails are public"
on storage.objects
for select
using (bucket_id = 'podcast-thumbnails');

drop policy if exists "Admins can upload podcast thumbnails" on storage.objects;
drop policy if exists "Admins can update podcast thumbnails" on storage.objects;
drop policy if exists "Admins can delete podcast thumbnails" on storage.objects;
