-- ============================================================
-- Migration 002: Relax write policies to any authenticated user
-- (For single-admin mess where any login = manager)
-- Run this in Supabase SQL Editor
-- ============================================================

-- Drop old admin-only write policies
DROP POLICY IF EXISTS "Admin insert members" ON public.members;
DROP POLICY IF EXISTS "Admin update members" ON public.members;
DROP POLICY IF EXISTS "Admin delete members" ON public.members;

DROP POLICY IF EXISTS "Admin insert meals" ON public.meals;
DROP POLICY IF EXISTS "Admin update meals" ON public.meals;
DROP POLICY IF EXISTS "Admin delete meals" ON public.meals;

DROP POLICY IF EXISTS "Admin insert daily_food" ON public.daily_food;
DROP POLICY IF EXISTS "Admin update daily_food" ON public.daily_food;
DROP POLICY IF EXISTS "Admin delete daily_food" ON public.daily_food;

DROP POLICY IF EXISTS "Admin insert bazar" ON public.bazar;
DROP POLICY IF EXISTS "Admin update bazar" ON public.bazar;
DROP POLICY IF EXISTS "Admin delete bazar" ON public.bazar;

DROP POLICY IF EXISTS "Admin insert deposits" ON public.deposits;
DROP POLICY IF EXISTS "Admin update deposits" ON public.deposits;
DROP POLICY IF EXISTS "Admin delete deposits" ON public.deposits;

DROP POLICY IF EXISTS "Admin insert expenses" ON public.expenses;
DROP POLICY IF EXISTS "Admin update expenses" ON public.expenses;
DROP POLICY IF EXISTS "Admin delete expenses" ON public.expenses;

DROP POLICY IF EXISTS "Admin update settings" ON public.settings;

-- New: Allow any authenticated user to write (single-admin system)
CREATE POLICY "Auth write members insert" ON public.members FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth write members update" ON public.members FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write members delete" ON public.members FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Auth write meals insert" ON public.meals FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth write meals update" ON public.meals FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write meals delete" ON public.meals FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Auth write daily_food insert" ON public.daily_food FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth write daily_food update" ON public.daily_food FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write daily_food delete" ON public.daily_food FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Auth write bazar insert" ON public.bazar FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth write bazar update" ON public.bazar FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write bazar delete" ON public.bazar FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Auth write deposits insert" ON public.deposits FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth write deposits update" ON public.deposits FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write deposits delete" ON public.deposits FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Auth write expenses insert" ON public.expenses FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Auth write expenses update" ON public.expenses FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write expenses delete" ON public.expenses FOR DELETE USING (auth.role() = 'authenticated');

CREATE POLICY "Auth write settings update" ON public.settings FOR UPDATE USING (auth.role() = 'authenticated');

-- Storage: allow authenticated users to upload/delete bazar images
DROP POLICY IF EXISTS "Admin upload bazar images" ON storage.objects;
DROP POLICY IF EXISTS "Admin update bazar images" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete bazar images" ON storage.objects;

CREATE POLICY "Auth upload bazar images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'bazar-images' AND auth.role() = 'authenticated');
CREATE POLICY "Auth update bazar images" ON storage.objects FOR UPDATE USING (bucket_id = 'bazar-images' AND auth.role() = 'authenticated');
CREATE POLICY "Auth delete bazar images" ON storage.objects FOR DELETE USING (bucket_id = 'bazar-images' AND auth.role() = 'authenticated');
