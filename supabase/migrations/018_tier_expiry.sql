-- 018 — Vencimiento del plan (pago manual)
--
-- `tier` dice qué plan tiene el usuario y `tier_expires_at` hasta cuándo.
-- `tier_expires_at = null` significa sin vencimiento (ej. cuentas viejas,
-- cortesías). El fin del día lo calcula la app al guardar (23:59:59.999 en la
-- zona del perfil) para que "vence el 6/6" signifique todo el 6/6.
--
-- `tier_source`: de dónde salió el plan (`manual` desde /admin, `founder` por
-- el programa de fundadores, `mercadopago` cuando se automatice). No se crea
-- tabla `subscriptions`: el cobro es manual por ahora.
--
-- IMPORTANTE: el trigger de 008 protege role/tier/status. Se reemplaza para
-- incluir también tier_expires_at y tier_source; si no, cualquier usuario con
-- JWT podría extenderse el Pro o cambiarse el origen desde PostgREST.

begin;

alter table public.profiles
  add column if not exists tier_expires_at timestamptz,
  add column if not exists tier_source text;

alter table public.profiles
  drop constraint if exists profiles_tier_source_check;

alter table public.profiles
  add constraint profiles_tier_source_check
  check (
    tier_source is null
    or tier_source in ('manual', 'founder', 'mercadopago')
  );

comment on column public.profiles.tier_expires_at is
  'Fin del día de vencimiento del plan (inclusive). null = sin vencimiento.';
comment on column public.profiles.tier_source is
  'Origen del plan: manual | founder | mercadopago.';

-- Para el recordatorio de vencimientos y el panel admin.
create index if not exists profiles_tier_expires_at_idx
  on public.profiles (tier_expires_at)
  where tier_expires_at is not null;

-- Las cuentas Pro que ya existían son manuales y sin vencimiento.
update public.profiles
set tier_source = 'manual'
where tier in ('pro', 'premium')
  and tier_source is null;

-- ── Candado de privilegios (incluye las columnas nuevas) ───────
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is not null
     and (
       new.role            is distinct from old.role
       or new.tier         is distinct from old.tier
       or new.status       is distinct from old.status
       or new.tier_expires_at is distinct from old.tier_expires_at
       or new.tier_source     is distinct from old.tier_source
     ) then
    raise exception 'No podés modificar role, tier, status, vencimiento ni origen del plan desde la app.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

comment on function public.protect_profile_privileges() is
  'Rechaza cambios de privilegios (role/tier/status/vencimiento/origen) hechos con un JWT de usuario. Se asignan por SQL o con service_role.';

commit;

-- ── Verificación ───────────────────────────────────────────────
select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
  and column_name in ('tier_expires_at', 'tier_source')
order by column_name;

select conname, pg_get_constraintdef(oid) as definicion
from pg_constraint
where conrelid = 'public.profiles'::regclass
  and conname = 'profiles_tier_source_check';
