-- Least-privilege grants for the browser-facing roles.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.collection_points TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.collection_points TO authenticated;

GRANT SELECT ON TABLE public.profiles TO authenticated;

GRANT SELECT ON TABLE public.electronics TO authenticated;
GRANT INSERT (user_id, device_type, quantity, condition, city, neighborhood, notes)
  ON TABLE public.electronics TO authenticated;
GRANT UPDATE (status) ON TABLE public.electronics TO authenticated;

GRANT SELECT ON TABLE public.notifications TO authenticated;
GRANT UPDATE (read_at) ON TABLE public.notifications TO authenticated;

DROP POLICY IF EXISTS "users create own electronics" ON public.electronics;
CREATE POLICY "users create own electronics"
ON public.electronics
FOR INSERT TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND status = 'Recebido'
);

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
