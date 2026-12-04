-- Consolidate overlapping permissive policies introduced by the platform expansion.
-- Keep the same intended access while ensuring one policy per role/action where practical.

-- Collection points: public active reads, admins, and organization members.
drop policy if exists "authenticated reads active points or admin" on public.collection_points;
drop policy if exists "organization members read own points" on public.collection_points;
create policy "authenticated reads active or own organization points"
on public.collection_points for select to authenticated
using (
  active = true
  or private.is_admin()
  or (
    organization_id is not null
    and exists (
      select 1 from public.organization_memberships m
      where m.organization_id = collection_points.organization_id
        and m.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "admins insert collection points" on public.collection_points;
drop policy if exists "organization managers insert points" on public.collection_points;
create policy "authorized insert collection points"
on public.collection_points for insert to authenticated
with check (
  private.is_admin()
  or (
    organization_id is not null
    and exists (
      select 1 from public.organization_memberships m
      where m.organization_id = collection_points.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin','editor')
    )
  )
);

drop policy if exists "admins update collection points" on public.collection_points;
drop policy if exists "organization managers update points" on public.collection_points;
create policy "authorized update collection points"
on public.collection_points for update to authenticated
using (
  private.is_admin()
  or (
    organization_id is not null
    and exists (
      select 1 from public.organization_memberships m
      where m.organization_id = collection_points.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin','editor')
    )
  )
)
with check (
  private.is_admin()
  or (
    organization_id is not null
    and exists (
      select 1 from public.organization_memberships m
      where m.organization_id = collection_points.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin','editor')
    )
  )
);

drop policy if exists "admins delete collection points" on public.collection_points;
drop policy if exists "organization managers delete points" on public.collection_points;
create policy "authorized delete collection points"
on public.collection_points for delete to authenticated
using (
  private.is_admin()
  or (
    organization_id is not null
    and exists (
      select 1 from public.organization_memberships m
      where m.organization_id = collection_points.organization_id
        and m.user_id = (select auth.uid())
        and m.role in ('owner','admin')
    )
  )
);

-- Organizations.
drop policy if exists "admins manage organizations" on public.organizations;
drop policy if exists "organizations read public or member" on public.organizations;
create policy "authenticated read organizations"
on public.organizations for select to authenticated
using (
  status = 'active'
  or private.is_admin()
  or exists (
    select 1 from public.organization_memberships m
    where m.organization_id = organizations.id
      and m.user_id = (select auth.uid())
  )
);
create policy "admins insert organizations" on public.organizations
for insert to authenticated with check (private.is_admin());
create policy "admins update organizations" on public.organizations
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admins delete organizations" on public.organizations
for delete to authenticated using (private.is_admin());

-- Organization memberships.
drop policy if exists "admins manage memberships" on public.organization_memberships;
drop policy if exists "members read own memberships" on public.organization_memberships;
create policy "authenticated read memberships"
on public.organization_memberships for select to authenticated
using (user_id = (select auth.uid()) or private.is_admin());
create policy "admins insert memberships" on public.organization_memberships
for insert to authenticated with check (private.is_admin());
create policy "admins update memberships" on public.organization_memberships
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admins delete memberships" on public.organization_memberships
for delete to authenticated using (private.is_admin());

-- Partners.
drop policy if exists "admins manage partners" on public.partner_profiles;
drop policy if exists "authenticated reads partners" on public.partner_profiles;
create policy "authenticated read partners"
on public.partner_profiles for select to authenticated
using (active = true or private.is_admin());
create policy "admins insert partners" on public.partner_profiles
for insert to authenticated with check (private.is_admin());
create policy "admins update partners" on public.partner_profiles
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admins delete partners" on public.partner_profiles
for delete to authenticated using (private.is_admin());

-- Challenges.
drop policy if exists "admins manage challenges" on public.challenges;
drop policy if exists "authenticated reads challenges" on public.challenges;
create policy "authenticated read challenges"
on public.challenges for select to authenticated
using (active = true or private.is_admin());
create policy "admins insert challenges" on public.challenges
for insert to authenticated with check (private.is_admin());
create policy "admins update challenges" on public.challenges
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admins delete challenges" on public.challenges
for delete to authenticated using (private.is_admin());

-- Subscription plans.
drop policy if exists "admins manage plans" on public.subscription_plans;
drop policy if exists "authenticated reads plans" on public.subscription_plans;
create policy "authenticated read plans"
on public.subscription_plans for select to authenticated
using (active = true or private.is_admin());
create policy "admins insert plans" on public.subscription_plans
for insert to authenticated with check (private.is_admin());
create policy "admins update plans" on public.subscription_plans
for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "admins delete plans" on public.subscription_plans
for delete to authenticated using (private.is_admin());
