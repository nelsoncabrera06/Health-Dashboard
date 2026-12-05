-- 017 — Leads del programa fundadores.
--
-- Formulario público de /precios. No hay auth: la tabla tiene RLS activo y
-- SIN policies, así que solo service_role escribe y lee. La API valida todo
-- y filtra lo que guarda.
--
-- `email` es único (case-insensitive) para que el mismo postulante no quede
-- duplicado si manda el formulario dos veces.

create table if not exists public.founder_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  email text not null check (char_length(email) between 5 and 200),
  goal text check (goal is null or char_length(goal) <= 600),
  is_current_user boolean not null default false,
  commitment boolean not null default false,
  source text,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'invited', 'active', 'rejected')),
  created_at timestamptz not null default now()
);

create unique index if not exists founder_leads_email_key
  on public.founder_leads (lower(email));

create index if not exists founder_leads_created_at_idx
  on public.founder_leads (created_at desc);

alter table public.founder_leads enable row level security;

comment on table public.founder_leads is
  'Postulaciones al programa fundadores desde /precios. Solo service_role.';
