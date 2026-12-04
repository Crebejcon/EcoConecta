-- CICLUNE platform expansion: additive schema only. Existing users, points and records are preserved.
create table if not exists public.collection_point_reports (
  id uuid primary key default gen_random_uuid(),
  point_id uuid not null references public.collection_points(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  organization_id uuid,
  reason text not null check (reason in ('Endereço incorreto','Local fechado','Não recebe esse material','Dados desatualizados','Outro')),
  description text not null check (char_length(description) between 5 and 1200),
  status text not null default 'Pendente' check (status in ('Pendente','Em análise','Resolvido','Improcedente')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  description text,
  logo_url text,
  brand_color text not null default '#9bdc55' check (brand_color ~ '^#[0-9A-Fa-f]{6}$'),
  plan_code text not null default 'free' check (plan_code in ('free','starter','pro','enterprise')),
  status text not null default 'pending' check (status in ('pending','active','suspended')),
  created_at timestamptz not null default now()
);

create table if not exists public.organization_memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner','admin','editor','analyst','viewer')),
  created_at timestamptz not null default now(),
  unique (organization_id,user_id)
);

alter table public.collection_points add column if not exists organization_id uuid references public.organizations(id) on delete set null;
alter table public.electronics add column if not exists organization_id uuid references public.organizations(id) on delete set null;

create table if not exists public.partner_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  category text not null default 'Parceiro',
  description text,
  website_url text,
  logo_url text,
  city text,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 5 and 1000),
  target_count integer not null default 1 check (target_count between 1 and 10000),
  reward_points integer not null default 10 check (reward_points between 0 and 100000),
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table if not exists public.challenge_participations (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (challenge_id,user_id)
);

create table if not exists public.user_reward_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  points integer not null check (points <> 0 and abs(points) <= 100000),
  reason text not null check (char_length(reason) between 3 and 240),
  challenge_id uuid references public.challenges(id) on delete set null,
  awarded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  code text primary key check (code in ('free','starter','pro','enterprise')),
  name text not null,
  description text not null,
  monthly_price numeric(10,2) not null default 0 check (monthly_price >= 0),
  features jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  sort_order integer not null default 0
);

insert into public.subscription_plans(code,name,description,monthly_price,features,sort_order)
values
 ('free','Inicial','Para conhecer a plataforma.','0','["Consulta pública de pontos","Cadastro básico de descartes"]'::jsonb,1),
 ('starter','Essencial','Para operações locais.','0','["Painel administrativo","Relatórios CSV","Gestão de pontos"]'::jsonb,2),
 ('pro','Profissional','Para operações em crescimento.','0','["Múltiplos operadores","Indicadores e relatórios","Desafios e parceiros"]'::jsonb,3),
 ('enterprise','Empresarial','Para redes e grandes operações.','0','["Estrutura multi-organização","Identidade visual própria","Integrações sob contrato"]'::jsonb,4)
on conflict (code) do nothing;

create index if not exists point_reports_status_created_idx on public.collection_point_reports(status,created_at desc);
create index if not exists point_reports_reporter_idx on public.collection_point_reports(reporter_id,created_at desc);
create index if not exists org_memberships_user_idx on public.organization_memberships(user_id,organization_id);
create index if not exists org_memberships_org_idx on public.organization_memberships(organization_id,role);
create index if not exists collection_points_org_active_idx on public.collection_points(organization_id,active);
create index if not exists electronics_org_created_idx on public.electronics(organization_id,created_at desc);
create index if not exists challenge_participations_user_idx on public.challenge_participations(user_id,created_at desc);
create index if not exists rewards_user_created_idx on public.user_reward_ledger(user_id,created_at desc);

alter table public.collection_point_reports enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.partner_profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_participations enable row level security;
alter table public.user_reward_ledger enable row level security;
alter table public.subscription_plans enable row level security;

drop policy if exists "reports insert own" on public.collection_point_reports;
create policy "reports insert own" on public.collection_point_reports for insert to authenticated
with check (reporter_id = (select auth.uid()) and exists (
  select 1 from public.collection_points p where p.id = point_id and p.active = true
));
drop policy if exists "reports read own or admin" on public.collection_point_reports;
create policy "reports read own or admin" on public.collection_point_reports for select to authenticated
using (reporter_id = (select auth.uid()) or private.is_admin());
drop policy if exists "admins manage reports" on public.collection_point_reports;
create policy "admins manage reports" on public.collection_point_reports for update to authenticated
using (private.is_admin()) with check (private.is_admin());

drop policy if exists "public reads active organizations" on public.organizations;
create policy "public reads active organizations" on public.organizations for select to anon using (status = 'active');
drop policy if exists "organizations read public or member" on public.organizations;
create policy "organizations read public or member" on public.organizations for select to authenticated
using (status = 'active' or private.is_admin() or exists (
  select 1 from public.organization_memberships m where m.organization_id = organizations.id and m.user_id = (select auth.uid())
));
drop policy if exists "admins manage organizations" on public.organizations;
create policy "admins manage organizations" on public.organizations for all to authenticated
using (private.is_admin()) with check (private.is_admin());

drop policy if exists "members read own memberships" on public.organization_memberships;
create policy "members read own memberships" on public.organization_memberships for select to authenticated
using (user_id = (select auth.uid()) or private.is_admin());
drop policy if exists "admins manage memberships" on public.organization_memberships;
create policy "admins manage memberships" on public.organization_memberships for all to authenticated
using (private.is_admin()) with check (private.is_admin());

drop policy if exists "public reads active partners" on public.partner_profiles;
drop policy if exists "authenticated reads partners" on public.partner_profiles;
create policy "public reads active partners" on public.partner_profiles for select to anon using (active = true);
create policy "authenticated reads partners" on public.partner_profiles for select to authenticated using (active = true or private.is_admin());
drop policy if exists "admins manage partners" on public.partner_profiles;
create policy "admins manage partners" on public.partner_profiles for all to authenticated
using (private.is_admin()) with check (private.is_admin());

drop policy if exists "public reads active challenges" on public.challenges;
drop policy if exists "authenticated reads challenges" on public.challenges;
create policy "public reads active challenges" on public.challenges for select to anon using (active = true);
create policy "authenticated reads challenges" on public.challenges for select to authenticated using (active = true or private.is_admin());
drop policy if exists "admins manage challenges" on public.challenges;
create policy "admins manage challenges" on public.challenges for all to authenticated
using (private.is_admin()) with check (private.is_admin());

drop policy if exists "users join own challenges" on public.challenge_participations;
create policy "users join own challenges" on public.challenge_participations for insert to authenticated
with check (user_id = (select auth.uid()) and progress = 0 and completed_at is null and exists (select 1 from public.challenges c where c.id = challenge_id and c.active = true));
drop policy if exists "users read own participation" on public.challenge_participations;
create policy "users read own participation" on public.challenge_participations for select to authenticated
using (user_id = (select auth.uid()) or private.is_admin());
drop policy if exists "admins update participation" on public.challenge_participations;
create policy "admins update participation" on public.challenge_participations for update to authenticated
using (private.is_admin()) with check (private.is_admin());

drop policy if exists "users read own rewards" on public.user_reward_ledger;
create policy "users read own rewards" on public.user_reward_ledger for select to authenticated
using (user_id = (select auth.uid()) or private.is_admin());
drop policy if exists "admins award rewards" on public.user_reward_ledger;
create policy "admins award rewards" on public.user_reward_ledger for insert to authenticated
with check (private.is_admin() and awarded_by = (select auth.uid()));

drop policy if exists "public reads active plans" on public.subscription_plans;
drop policy if exists "authenticated reads plans" on public.subscription_plans;
create policy "public reads active plans" on public.subscription_plans for select to anon using (active = true);
create policy "authenticated reads plans" on public.subscription_plans for select to authenticated using (active = true or private.is_admin());
drop policy if exists "admins manage plans" on public.subscription_plans;
create policy "admins manage plans" on public.subscription_plans for all to authenticated
using (private.is_admin()) with check (private.is_admin());

-- Organization members can inspect all points belonging to their own operation.
drop policy if exists "organization members read own points" on public.collection_points;
create policy "organization members read own points" on public.collection_points for select to authenticated
using (organization_id is not null and exists (
  select 1 from public.organization_memberships m
  where m.organization_id = collection_points.organization_id
    and m.user_id = (select auth.uid())
));
\n-- Organization managers may manage only their own organization's points.
drop policy if exists "organization managers insert points" on public.collection_points;
create policy "organization managers insert points" on public.collection_points for insert to authenticated
with check (organization_id is not null and exists (
  select 1 from public.organization_memberships m
  where m.organization_id = collection_points.organization_id
    and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor')
));
drop policy if exists "organization managers update points" on public.collection_points;
create policy "organization managers update points" on public.collection_points for update to authenticated
using (organization_id is not null and exists (
  select 1 from public.organization_memberships m
  where m.organization_id = collection_points.organization_id
    and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor')
))
with check (organization_id is not null and exists (
  select 1 from public.organization_memberships m
  where m.organization_id = collection_points.organization_id
    and m.user_id = (select auth.uid()) and m.role in ('owner','admin','editor')
));
drop policy if exists "organization managers delete points" on public.collection_points;
create policy "organization managers delete points" on public.collection_points for delete to authenticated
using (organization_id is not null and exists (
  select 1 from public.organization_memberships m
  where m.organization_id = collection_points.organization_id
    and m.user_id = (select auth.uid()) and m.role in ('owner','admin')
));

revoke all privileges on table public.collection_point_reports, public.organizations, public.organization_memberships,
 public.partner_profiles, public.challenges, public.challenge_participations, public.user_reward_ledger, public.subscription_plans
from public, anon, authenticated;

grant select on public.collection_point_reports to authenticated;
grant insert (point_id,reporter_id,reason,description) on public.collection_point_reports to authenticated;
grant update (status,reviewed_by,reviewed_at) on public.collection_point_reports to authenticated;
grant select on public.organizations to anon, authenticated;\ngrant select on public.organization_memberships to authenticated;
grant select, insert, update, delete on public.organizations, public.organization_memberships to authenticated;
grant select on public.partner_profiles, public.challenges, public.subscription_plans to anon, authenticated;
grant insert, update, delete on public.partner_profiles, public.challenges, public.subscription_plans to authenticated;
grant select, insert on public.challenge_participations to authenticated;
grant update (progress,completed_at) on public.challenge_participations to authenticated;
grant select, insert on public.user_reward_ledger to authenticated;
