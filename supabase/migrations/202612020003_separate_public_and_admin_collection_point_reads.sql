DROP POLICY IF EXISTS "public reads active collection points" ON public.collection_points;
CREATE POLICY "anonymous reads active collection points" ON public.collection_points FOR SELECT TO anon USING (active = true);
CREATE POLICY "authenticated reads active points or admin" ON public.collection_points FOR SELECT TO authenticated USING (active = true OR private.is_admin());
