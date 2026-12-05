-- ============================================================
-- 180DC Management System - Supabase Cloud Setup
-- Copy-paste entire file into Supabase SQL Editor (https://supabase.com/dashboard/project/<ref>/sql)
-- Run once on a fresh project
-- ============================================================

-- 01: Add auth_user_id to anggota + backfill
-- ============================================================
ALTER TABLE public.anggota
ADD COLUMN IF NOT EXISTS auth_user_id uuid UNIQUE;

CREATE INDEX IF NOT EXISTS idx_anggota_auth_user_id ON public.anggota(auth_user_id);

-- Backfill existing rows by matching email
UPDATE public.anggota a
SET auth_user_id = u.id
FROM auth.users u
WHERE a.auth_user_id IS NULL
  AND a.email = u.email;

-- 02: Row Level Security policies (read-only for authenticated)
-- ============================================================
ALTER TABLE public.anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anggota_tetap ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.probies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proyek ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverable ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penugasan_anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluasi_kinerja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.klien ENABLE ROW LEVEL SECURITY;

-- Authenticated read policies
DROP POLICY IF EXISTS "authenticated_read_anggota" ON public.anggota;
CREATE POLICY "authenticated_read_anggota" ON public.anggota
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_anggota_tetap" ON public.anggota_tetap;
CREATE POLICY "authenticated_read_anggota_tetap" ON public.anggota_tetap
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_probies" ON public.probies;
CREATE POLICY "authenticated_read_probies" ON public.probies
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_proyek" ON public.proyek;
CREATE POLICY "authenticated_read_proyek" ON public.proyek
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_deliverable" ON public.deliverable;
CREATE POLICY "authenticated_read_deliverable" ON public.deliverable
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_penugasan_anggota" ON public.penugasan_anggota;
CREATE POLICY "authenticated_read_penugasan_anggota" ON public.penugasan_anggota
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_evaluasi_kinerja" ON public.evaluasi_kinerja;
CREATE POLICY "authenticated_read_evaluasi_kinerja" ON public.evaluasi_kinerja
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated_read_klien" ON public.klien;
CREATE POLICY "authenticated_read_klien" ON public.klien
  FOR SELECT TO authenticated USING (true);

-- 03: Realtime publication
-- ============================================================
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR TABLE
  public.proyek,
  public.deliverable,
  public.penugasan_anggota;

-- 04: Business rule triggers
-- ============================================================

-- 4.1: Max 2 active projects per member
CREATE OR REPLACE FUNCTION public.check_max_active_projects()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status_proyek = 'Active' THEN
    IF EXISTS (
      SELECT 1 FROM public.penugasan_anggota pa
      JOIN public.proyek p ON p.id_proyek = pa.id_proyek
      WHERE pa.id_anggota = NEW.id_anggota
        AND p.status_proyek = 'Active'
        AND p.id_proyek != NEW.id_proyek
      HAVING COUNT(*) >= 2
    ) THEN
      RAISE EXCEPTION 'Member already has 2 active projects';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_max_active_projects ON public.penugasan_anggota;
CREATE TRIGGER trigger_max_active_projects
BEFORE INSERT OR UPDATE ON public.penugasan_anggota
FOR EACH ROW EXECUTE FUNCTION public.check_max_active_projects();

-- 4.2: Deliverable only for Active projects
CREATE OR REPLACE FUNCTION public.check_deliverable_active_project()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id_proyek IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.proyek
      WHERE id_proyek = NEW.id_proyek
        AND status_proyek = 'Active'
    ) THEN
      RAISE EXCEPTION 'Deliverable can only be created for Active projects';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_deliverable_active_project ON public.deliverable;
CREATE TRIGGER trigger_deliverable_active_project
BEFORE INSERT OR UPDATE ON public.deliverable
FOR EACH ROW EXECUTE FUNCTION public.check_deliverable_active_project();

-- 4.3: Evaluator must be assigned to project
CREATE OR REPLACE FUNCTION public.check_evaluation_member_assigned()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  evaluator_id uuid;
BEGIN
  SELECT pa.id_anggota INTO evaluator_id
  FROM public.penugasan_anggota pa
  WHERE pa.id_penugasan = NEW.id_penugasan;

  IF evaluator_id IS NULL THEN
    RAISE EXCEPTION 'Penugasan not found';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.penugasan_anggota
    WHERE id_proyek = (
      SELECT id_proyek FROM public.penugasan_anggota WHERE id_penugasan = NEW.id_penugasan
    )
    AND id_anggota = evaluator_id
  ) THEN
    RAISE EXCEPTION 'Evaluator must be assigned to the project';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_evaluation_member_assigned ON public.evaluasi_kinerja;
CREATE TRIGGER trigger_evaluation_member_assigned
BEFORE INSERT ON public.evaluasi_kinerja
FOR EACH ROW EXECUTE FUNCTION public.check_evaluation_member_assigned();

-- 05: ID sequences + formatted ID trigger (A001, PRJ001, KLN01)
-- ============================================================
CREATE SEQUENCE IF NOT EXISTS public.anggota_id_seq;
CREATE SEQUENCE IF NOT EXISTS public.proyek_id_seq;
CREATE SEQUENCE IF NOT EXISTS public.klien_id_seq;

CREATE OR REPLACE FUNCTION public.generate_formatted_id()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'anggota' THEN
    IF NEW.id_anggota IS NULL OR NEW.id_anggota = '' THEN
      NEW.id_anggota := 'A' || LPAD(nextval('public.anggota_id_seq')::text, 3, '0');
    END IF;
  ELSIF TG_TABLE_NAME = 'proyek' THEN
    IF NEW.id_proyek IS NULL OR NEW.id_proyek = '' THEN
      NEW.id_proyek := 'PRJ' || LPAD(nextval('public.proyek_id_seq')::text, 3, '0');
    END IF;
  ELSIF TG_TABLE_NAME = 'klien' THEN
    IF NEW.id_klien IS NULL OR NEW.id_klien = '' THEN
      NEW.id_klien := 'KLN' || LPAD(nextval('public.klien_id_seq')::text, 2, '0');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_generate_anggota_id ON public.anggota;
CREATE TRIGGER trigger_generate_anggota_id
BEFORE INSERT ON public.anggota
FOR EACH ROW EXECUTE FUNCTION public.generate_formatted_id();

DROP TRIGGER IF EXISTS trigger_generate_proyek_id ON public.proyek;
CREATE TRIGGER trigger_generate_proyek_id
BEFORE INSERT ON public.proyek
FOR EACH ROW EXECUTE FUNCTION public.generate_formatted_id();

DROP TRIGGER IF EXISTS trigger_generate_klien_id ON public.klien;
CREATE TRIGGER trigger_generate_klien_id
BEFORE INSERT ON public.klien
FOR EACH ROW EXECUTE FUNCTION public.generate_formatted_id();

-- 06: Dashboard RPC
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_dashboard_metrics()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'total_anggota', (SELECT count(*) FROM public.anggota),
    'total_proyek', (SELECT count(*) FROM public.proyek),
    'active_proyek', (SELECT count(*) FROM public.proyek WHERE status_proyek = 'Active'),
    'total_deliverable', (SELECT count(*) FROM public.deliverable),
    'pending_deliverable', (SELECT count(*) FROM public.deliverable WHERE status_tugas IN ('Pending', 'In Progress', 'Under Review')),
    'total_evaluasi', (SELECT count(*) FROM public.evaluasi_kinerja),
    'avg_score', (SELECT COALESCE(round(avg(skor)::numeric, 1), 0) FROM public.evaluasi_kinerja),
    'recent_projects', (
      SELECT jsonb_agg(jsonb_build_object(
        'id_proyek', id_proyek,
        'nama_proyek', nama_proyek,
        'status_proyek', status_proyek,
        'tanggal_mulai', tanggal_mulai,
        'tanggal_selesai', tanggal_selesai
      ) ORDER BY tanggal_mulai DESC)
      FROM public.proyek
      ORDER BY tanggal_mulai DESC
      LIMIT 5
    ),
    'upcoming_deadlines', (
      SELECT jsonb_agg(jsonb_build_object(
        'id_deliverable', id_deliverable,
        'nama_deliverable', nama_deliverable,
        'tanggal_jatuh_tempo', tanggal_jatuh_tempo,
        'status_tugas', status_tugas,
        'id_proyek', id_proyek
      ) ORDER BY tanggal_jatuh_tempo ASC)
      FROM public.deliverable
      WHERE status_tugas IN ('Pending', 'In Progress', 'Under Review')
        AND tanggal_jatuh_tempo IS NOT NULL
      ORDER BY tanggal_jatuh_tempo ASC
      LIMIT 5
    )
  ) INTO result;
  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_dashboard_metrics() TO authenticated;

-- Seed data (optional - run if you want sample data)
-- ============================================================
-- INSERT INTO public.klien (nama_organisasi, kontak_person, email, alamat)
-- VALUES
--   ('PT Bank Rakyat Indonesia', 'Budi Santoso', 'budi@bri.co.id', 'Jakarta'),
--   ('PT Telkom Indonesia', 'Siti Rahayu', 'siti@telkom.co.id', 'Bandung'),
--   ('Kementerian Keuangan', 'Ahmad Wijaya', 'ahmad@kemenkeu.go.id', 'Jakarta');

-- INSERT INTO public.anggota (nama_lengkap, email, nomor_telepon, divisi, peran, angkatan, status_anggota)
-- VALUES
--   ('Nizar Adi Saputra', 'nizar@180dc.org', '081234567890', 'Consulting', 'Project Leader', '2023', 'Active'),
--   ('Vanya Alifia', 'vanya@180dc.org', '081234567891', 'Research', 'Consultant', '2023', 'Active'),
--   ('Andi Pratama', 'andi@180dc.org', '081234567892', 'Consulting', 'Consultant', '2024', 'Active');

-- INSERT INTO public.anggota_tetap (id_anggota, jabatan) VALUES
--   ('A001', 'President'),
--   ('A002', 'Vice President');

-- INSERT INTO public.probies (id_anggota, status_probies) VALUES
--   ('A003', 'Active');

-- Insert proyek (IDs auto-generated via trigger)
-- INSERT INTO public.proyek (nama_proyek, tanggal_mulai, tanggal_selesai, status_proyek, deskripsi, id_klien)
-- VALUES
--   ('Digital Transformation BRI', '2024-01-15', '2024-06-30', 'Active', 'Strategi digital banking', 'KLN01'),
--   ('Telkom Cloud Migration', '2024-03-01', '2024-08-31', 'Proposed', 'Migrasi ke cloud native', 'KLN02');

-- ============================================================
-- After running: enable Realtime in Dashboard → Replication → supabase_realtime
-- Verify: SELECT * FROM public.get_dashboard_metrics();
-- ============================================================