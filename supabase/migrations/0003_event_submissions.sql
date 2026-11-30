-- Eventos que mandan negocios y vecinos desde «Publicar mi evento».
-- Entran como 'pendiente' y solo se publican en la Agenda después de revisarlos a mano.

create table if not exists public.event_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pendiente' check (status in ('pendiente', 'aprobado', 'rechazado')),
  event_name text not null,
  event_date date not null,
  start_time time,
  place text not null,
  description text not null,
  link text not null default '',
  contact_name text not null,
  phone text not null,
  email text not null
);

-- Igual que el resto: solo el servidor (service_role) lee y escribe.
alter table public.event_submissions enable row level security;
grant select, insert, update, delete on public.event_submissions to service_role;
