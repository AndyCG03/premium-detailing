-- Premium Auto & Trucks Detailing — esquema Supabase (v1)
-- Ya aplicado en el proyecto Supabase "premium-detailing" (qwcmfqtkvjizemeluxli). Para un proyecto nuevo: SQL Editor. Luego crear el usuario admin en Authentication › Users
-- y agregar su id a la tabla staff.

create extension if not exists btree_gist with schema extensions;
create schema if not exists private; -- funciones internas (no expuestas por la API)
grant usage on schema private to anon, authenticated;

create table if not exists staff (
  user_id uuid primary key references auth.users on delete cascade,
  name text not null,
  role text not null default 'owner' check (role in ('owner','manager','technician'))
);

create table if not exists settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'
);
insert into settings (id) values (1) on conflict do nothing;

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','on_the_way','in_progress','completed','cancelled','no_show')),
  vehicle_type text not null check (vehicle_type in ('sedan','suv','truck','van')),
  vehicle jsonb not null default '{}',
  plan_id text not null,
  plan_name text not null,
  addons jsonb not null default '[]',
  condition text not null default 'normal',
  address text not null,
  zip text not null,
  customer jsonb not null,
  notes text not null default '',
  subtotal int not null,
  deposit_amount int not null default 0,
  internal_notes text,
  -- 1 van: impide citas solapadas activas (subir a un modelo por van si crece la capacidad)
  constraint no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&)
    where (status not in ('cancelled','no_show'))
);
create index if not exists bookings_starts_idx on bookings (starts_at);

alter table staff enable row level security;
alter table settings enable row level security;
alter table bookings enable row level security;

create or replace function private.is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid()) $$;

-- settings: lectura pública (horario, ZIPs, precios), escritura solo staff
create policy settings_read on settings for select using (true);
create policy settings_write on settings for all using (private.is_staff()) with check (private.is_staff());

-- bookings: solo staff lee/edita. El público crea vía RPC create_booking.
create policy bookings_staff on bookings for all using (private.is_staff()) with check (private.is_staff());
create policy staff_self on staff for select using (user_id = auth.uid());

-- Horarios ocupados sin datos personales
create or replace function busy_slots(from_ts timestamptz, to_ts timestamptz)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path = public as $$
  select starts_at, ends_at from bookings
  where status not in ('cancelled','no_show') and starts_at < to_ts and ends_at > from_ts
$$;

-- Crear reserva pública (valida y fuerza estado pending)
create or replace function create_booking(payload jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
  s timestamptz := (payload->>'starts_at')::timestamptz;
  e timestamptz := (payload->>'ends_at')::timestamptz;
begin
  -- validaciones del lado servidor (el navegador no es de confianza)
  if s is null or e is null or s < now() or e <= s or s > now() + interval '120 days' or e - s > interval '12 hours' then
    raise exception 'Horario inválido';
  end if;
  if coalesce(payload->>'zip','') !~ '^[0-9]{5}$' then raise exception 'Código postal inválido'; end if;
  if coalesce((payload->>'subtotal')::int, -1) < 0 or coalesce((payload->>'deposit_amount')::int, 0) < 0 then raise exception 'Monto inválido'; end if;
  if length(coalesce(payload->>'address','')) not between 5 and 300
     or length(coalesce(payload->>'notes','')) > 2000
     or length(coalesce(payload->'customer'->>'name','')) not between 2 and 120
     or length(coalesce(payload->'customer'->>'phone','')) not between 7 and 30
     or length(coalesce(payload->'customer'->>'email','')) > 200 then
    raise exception 'Datos inválidos';
  end if;
  insert into bookings (starts_at, ends_at, status, vehicle_type, vehicle, plan_id, plan_name, addons, condition,
                        address, zip, customer, notes, subtotal, deposit_amount)
  values (s, e, 'pending',
          payload->>'vehicle_type', coalesce(payload->'vehicle','{}'), left(payload->>'plan_id', 80), left(payload->>'plan_name', 120),
          coalesce(payload->'addons','[]'), coalesce(payload->>'condition','normal'),
          payload->>'address', payload->>'zip', payload->'customer', coalesce(payload->>'notes',''),
          (payload->>'subtotal')::int, coalesce((payload->>'deposit_amount')::int, 0))
  returning id into new_id;
  return new_id;
exception when exclusion_violation then
  raise exception 'Ese horario acaba de ocuparse. Elige otro, por favor.';
end $$;

revoke all on function private.is_staff() from public;
grant execute on function private.is_staff() to anon, authenticated;
revoke all on function create_booking(jsonb) from public;
revoke all on function busy_slots(timestamptz, timestamptz) from public;
grant execute on function busy_slots(timestamptz, timestamptz) to anon, authenticated;
grant execute on function create_booking(jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Contenido editable del sitio (Admin › Contenido)
-- ---------------------------------------------------------------------------
create table if not exists site_content (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
insert into site_content (id) values (1) on conflict do nothing;
alter table site_content enable row level security;
create policy site_content_read on site_content for select using (true);
create policy site_content_write on site_content for all using (private.is_staff()) with check (private.is_staff());

-- Fotos subidas desde el admin (antes/después). Bucket público de solo lectura.
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;
-- (bucket público: las fotos se sirven por URL pública; no se permite listar archivos)
create policy media_write on storage.objects for insert with check (bucket_id = 'media' and private.is_staff());
create policy media_delete on storage.objects for delete using (bucket_id = 'media' and private.is_staff());
