-- Scope table policies to the correct application roles.
DROP POLICY IF EXISTS "admin manages collection points" ON public.collection_points;
CREATE POLICY "admins insert collection points" ON public.collection_points FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "admins update collection points" ON public.collection_points FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "admins delete collection points" ON public.collection_points FOR DELETE TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "admin updates electronics" ON public.electronics;
CREATE POLICY "admin updates electronics" ON public.electronics FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "users create own electronics" ON public.electronics;
CREATE POLICY "users create own electronics" ON public.electronics FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "users read own electronics or admin" ON public.electronics;
CREATE POLICY "users read own electronics or admin" ON public.electronics FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS "users mark own notifications read" ON public.notifications;
CREATE POLICY "users mark own notifications read" ON public.notifications FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "users read own notifications" ON public.notifications;
CREATE POLICY "users read own notifications" ON public.notifications FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "profile read own or admin" ON public.profiles;
CREATE POLICY "profile read own or admin" ON public.profiles FOR SELECT TO authenticated USING (id = (SELECT auth.uid()) OR public.is_admin());
DROP POLICY IF EXISTS "profile update own name" ON public.profiles;
CREATE POLICY "profile update own name" ON public.profiles FOR UPDATE TO authenticated USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()) AND role = 'user');

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_electronics_status() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE INDEX IF NOT EXISTS electronics_user_id_idx ON public.electronics(user_id);
CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON public.notifications(user_id);
