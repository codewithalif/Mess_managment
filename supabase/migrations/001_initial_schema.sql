-- ============================================================
-- Mess Manager - Initial Supabase Schema & RLS Migration
-- ============================================================

-- 1. Helper function to verify admin role from JWT app_metadata
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', FALSE);
$$;

-- 2. Members table (max 50 active members enforced by trigger)
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
  phone TEXT NOT NULL CHECK (char_length(trim(phone)) > 0),
  opening_balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.enforce_max_active_members()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  active_count INTEGER;
BEGIN
  IF NEW.is_active = TRUE THEN
    SELECT COUNT(*) INTO active_count
    FROM public.members
    WHERE is_active = TRUE AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::UUID);

    IF active_count >= 50 THEN
      RAISE EXCEPTION 'Maximum 50 active members allowed.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_max_active_members ON public.members;
CREATE TRIGGER trg_enforce_max_active_members
  BEFORE INSERT OR UPDATE ON public.members
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_max_active_members();

-- 3. Meals table
CREATE TABLE IF NOT EXISTS public.meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  breakfast NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (breakfast >= 0),
  lunch NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (lunch >= 0),
  dinner NUMERIC(4, 2) NOT NULL DEFAULT 0 CHECK (dinner >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member_id, date)
);

CREATE INDEX IF NOT EXISTS idx_meals_date ON public.meals(date);
CREATE INDEX IF NOT EXISTS idx_meals_member_date ON public.meals(member_id, date);

-- 4. Daily Food Menu table
CREATE TABLE IF NOT EXISTS public.daily_food (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  breakfast TEXT NOT NULL DEFAULT '',
  lunch TEXT NOT NULL DEFAULT '',
  dinner TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_daily_food_date ON public.daily_food(date DESC);

-- 5. Daily Bazar table (meal-related expenses)
CREATE TABLE IF NOT EXISTS public.bazar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  buyer_name TEXT NOT NULL CHECK (char_length(trim(buyer_name)) > 0),
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount > 0),
  note TEXT NOT NULL DEFAULT '',
  images TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bazar_date ON public.bazar(date DESC);

-- 6. Deposits table
CREATE TABLE IF NOT EXISTS public.deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deposits_date ON public.deposits(date DESC);
CREATE INDEX IF NOT EXISTS idx_deposits_member_id ON public.deposits(member_id);

-- 7. Other Expenses table (non-meal expenses: gas, electricity, wifi, etc.)
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('গ্যাস বিল', 'বিদ্যুৎ বিল', 'ওয়াইফাই বিল', 'পরিচ্ছন্নতা', 'অন্যান্য')),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  date DATE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON public.expenses(date DESC);

-- 8. Settings table (single-row config)
CREATE TABLE IF NOT EXISTS public.settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  mess_name TEXT NOT NULL DEFAULT 'সবুজ বাংলা মেস',
  manager_name TEXT NOT NULL DEFAULT 'ম্যানেজার',
  manager_phone TEXT NOT NULL DEFAULT '',
  current_month TEXT NOT NULL DEFAULT '2026-11',
  address TEXT NOT NULL DEFAULT '',
  default_meal_rate_alert NUMERIC(8, 2) NOT NULL DEFAULT 65,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.settings (id, mess_name, manager_name, manager_phone, current_month, address)
VALUES (1, 'সবুজ বাংলা মেস', 'মোঃ আলিফ হোসেন', '01711-223344', '2026-11', 'মিরপুর-১০, ঢাকা-১২১৬')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- Row Level Security (RLS)
-- Public visitors: SELECT only
-- Admin (app_metadata.role = 'admin'): full CRUD
-- ============================================================

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_food ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bazar ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Public read members" ON public.members FOR SELECT USING (TRUE);
CREATE POLICY "Public read meals" ON public.meals FOR SELECT USING (TRUE);
CREATE POLICY "Public read daily_food" ON public.daily_food FOR SELECT USING (TRUE);
CREATE POLICY "Public read bazar" ON public.bazar FOR SELECT USING (TRUE);
CREATE POLICY "Public read deposits" ON public.deposits FOR SELECT USING (TRUE);
CREATE POLICY "Public read expenses" ON public.expenses FOR SELECT USING (TRUE);
CREATE POLICY "Public read settings" ON public.settings FOR SELECT USING (TRUE);

-- Admin write policies
CREATE POLICY "Admin insert members" ON public.members FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update members" ON public.members FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete members" ON public.members FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin insert meals" ON public.meals FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update meals" ON public.meals FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete meals" ON public.meals FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin insert daily_food" ON public.daily_food FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update daily_food" ON public.daily_food FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete daily_food" ON public.daily_food FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin insert bazar" ON public.bazar FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update bazar" ON public.bazar FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete bazar" ON public.bazar FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin insert deposits" ON public.deposits FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update deposits" ON public.deposits FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete deposits" ON public.deposits FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin insert expenses" ON public.expenses FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update expenses" ON public.expenses FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin delete expenses" ON public.expenses FOR DELETE USING (public.is_admin());

CREATE POLICY "Admin update settings" ON public.settings FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================
-- Storage Bucket & Policies for Bazar Images
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('bazar-images', 'bazar-images', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view bazar images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'bazar-images');

CREATE POLICY "Admin upload bazar images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'bazar-images' AND public.is_admin());

CREATE POLICY "Admin update bazar images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'bazar-images' AND public.is_admin());

CREATE POLICY "Admin delete bazar images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'bazar-images' AND public.is_admin());
