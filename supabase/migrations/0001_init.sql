-- FormenteraHub fase 0: solicitudes de la página "Próximamente"

create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'nuevo',
  name text not null,
  email text not null,
  phone text not null,
  roles text[] not null,
  languages text[] not null,
  experience text not null default '',
  available_from date not null,
  full_season boolean not null,
  housing text not null check (housing in ('tengo','no_tengo','busco')),
  cv_path text
);

create table if not exists public.hiring_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'nuevo',
  business_name text not null,
  contact_name text not null,
  phone text not null,
  email text not null,
  business_type text not null,
  roles_needed text[] not null,
  headcount int not null check (headcount between 1 and 50),
  start_date date not null,
  offers_housing boolean not null,
  notes text not null default ''
);

create table if not exists public.business_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'nuevo',
  business_name text not null,
  contact_name text not null,
  phone text not null,
  email text not null,
  business_type text not null,
  web_or_instagram text not null default '',
  interests text[] not null,
  message text not null default ''
);

-- Solo el servidor (service role) lee y escribe: RLS activado y sin políticas públicas.
alter table public.candidates enable row level security;
alter table public.hiring_requests enable row level security;
alter table public.business_leads enable row level security;

-- Las tablas nuevas no se exponen solas a la API: solo el servidor (service_role) puede escribir y leer.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.candidates, public.hiring_requests, public.business_leads to service_role;

-- Bucket privado para CVs
insert into storage.buckets (id, name, public)
values ('cvs', 'cvs', false)
on conflict (id) do nothing;
