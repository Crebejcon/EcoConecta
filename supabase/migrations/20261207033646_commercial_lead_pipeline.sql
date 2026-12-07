create table if not exists public.commercial_leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null check (char_length(btrim(company_name)) between 2 and 160),
  contact_name text not null check (char_length(btrim(contact_name)) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
  phone text check (phone is null or char_length(phone) between 7 and 30),
  organization_type text not null check (organization_type in ('Prefeitura ou órgão público','Cooperativa ou recicladora','Empresa','Instituição de ensino','Associação ou ONG','Outro')),
  city text not null check (char_length(btrim(city)) between 2 and 100),
  state text not null check (char_length(btrim(state)) = 2),
  collection_points integer not null default 0 check (collection_points between 0 and 50000),
  estimated_volume text check (estimated_volume is null or estimated_volume in ('Até 50 kg','51 a 200 kg','201 a 500 kg','501 kg a 1 tonelada','Mais de 1 tonelada','Ainda não estimado')),
  services text[] not null default '{}'::text[] check (cardinality(services) <= 10),
  plan_code text check (plan_code is null or plan_code in ('free','starter','pro','enterprise')),
  details text check (details is null or char_length(details) <= 2000),
  status text not null default 'Novo' check (status in ('Novo','Em contato','Proposta enviada','Em negociação','Fechado','Não convertido')),
  quoted_amount numeric(12,2) check (quoted_amount is null or quoted_amount >= 0),
  admin_notes text check (admin_notes is null or char_length(admin_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.commercial_leads enable row level security;
drop policy if exists "public can submit commercial leads" on public.commercial_leads;
create policy "public can submit commercial leads" on public.commercial_leads for insert to anon, authenticated with check (char_length(btrim(company_name)) between 2 and 160 and char_length(btrim(contact_name)) between 2 and 120 and char_length(btrim(city)) between 2 and 100 and char_length(btrim(state)) = 2);
drop policy if exists "admins read commercial leads" on public.commercial_leads;
create policy "admins read commercial leads" on public.commercial_leads for select to authenticated using ((select private.is_admin()));
drop policy if exists "admins update commercial leads" on public.commercial_leads;
create policy "admins update commercial leads" on public.commercial_leads for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
revoke all on public.commercial_leads from anon, authenticated;
grant insert on public.commercial_leads to anon, authenticated;
grant select, update on public.commercial_leads to authenticated;
create index if not exists commercial_leads_created_at_idx on public.commercial_leads (created_at desc);
create index if not exists commercial_leads_status_created_at_idx on public.commercial_leads (status, created_at desc);
create or replace function public.set_commercial_lead_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists commercial_leads_updated_at on public.commercial_leads;
create trigger commercial_leads_updated_at before update on public.commercial_leads for each row execute function public.set_commercial_lead_updated_at();
revoke all on function public.set_commercial_lead_updated_at() from public, anon, authenticated;
