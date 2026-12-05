-- ============================================================
-- 180DC Management System - Supabase Cloud Setup (v2, matches original dump)
-- Copy-paste entire file into Supabase SQL Editor (https://supabase.com/dashboard/project/umjoyrcnzbmrkxtzuofm/sql)
-- Run once on a fresh project
-- ============================================================

-- 01: Core tables (exact schema from original dump)
-- ============================================================

CREATE TABLE public.anggota (
    id_anggota character(10) NOT NULL,
    nama character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    no_hp character varying(20),
    tanggal_bergabung date NOT NULL,
    PRIMARY KEY (id_anggota)
);

CREATE TABLE public.anggota_tetap (
    id_anggota character(10) NOT NULL,
    jabatan_functional character varying(100) NOT NULL,
    tingkat_keahlian character varying(50) NOT NULL,
    PRIMARY KEY (id_anggota),
    FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE
);

CREATE TABLE public.klien (
    id_klien character(10) NOT NULL,
    nama_organisasi character varying(100) NOT NULL,
    jenis_organisasi character varying(50) NOT NULL,
    kontak_person character varying(100),
    email character varying(150),
    alamat character varying(200),
    PRIMARY KEY (id_klien),
    CONSTRAINT klien_jenis_organisasi_check CHECK (jenis_organisasi IN ('NPO', 'Social Enterprise', 'UMKM'))
);

CREATE TABLE public.proyek (
    id_proyek character(10) NOT NULL,
    nama_proyek character varying(200) NOT NULL,
    tanggal_mulai date NOT NULL,
    tanggal_selesai date,
    status_proyek character(20) NOT NULL,
    id_klien character(10) NOT NULL,
    PRIMARY KEY (id_proyek),
    FOREIGN KEY (id_klien) REFERENCES public.klien(id_klien) ON DELETE RESTRICT,
    CONSTRAINT proyek_status_proyek_check CHECK (status_proyek IN ('Proposed', 'Active', 'Under Review', 'Completed')),
    CONSTRAINT proyek_check CHECK (CASE WHEN tanggal_selesai IS NULL THEN true ELSE tanggal_selesai >= tanggal_mulai END)
);

CREATE TABLE public.deliverable (
    id_proyek character(10) NOT NULL,
    id_deliverable integer NOT NULL,
    nama_tugas character varying(200) NOT NULL,
    tenggat_waktu date,
    status_tugas character(20) NOT NULL,
    PRIMARY KEY (id_proyek, id_deliverable),
    FOREIGN KEY (id_proyek) REFERENCES public.proyek(id_proyek) ON DELETE CASCADE,
    CONSTRAINT deliverable_status_tugas_check CHECK (status_tugas IN ('To Do', 'In Progress', 'Completed'))
);

CREATE TABLE public.penugasan_anggota (
    id_anggota character(10) NOT NULL,
    id_proyek character(10) NOT NULL,
    peran character varying(50) NOT NULL,
    PRIMARY KEY (id_anggota, id_proyek),
    FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE,
    FOREIGN KEY (id_proyek) REFERENCES public.proyek(id_proyek) ON DELETE CASCADE,
    CONSTRAINT penugasan_anggota_peran_check CHECK (peran IN ('Project Leader', 'Consultant'))
);

CREATE TABLE public.evaluasi_kinerja (
    id_evaluasi integer NOT NULL GENERATED ALWAYS AS IDENTITY (
        SEQUENCE NAME public.evaluasi_kinerja_id_evaluasi_seq
        START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1
    ),
    skor_kinerja integer NOT NULL,
    catatan_review text,
    tanggal_evaluasi date NOT NULL,
    id_anggota character(10) NOT NULL,
    id_proyek character(10) NOT NULL,
    PRIMARY KEY (id_evaluasi),
    FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE,
    FOREIGN KEY (id_proyek) REFERENCES public.proyek(id_proyek) ON DELETE CASCADE,
    CONSTRAINT evaluasi_kinerja_skor_kinerja_check CHECK (skor_kinerja BETWEEN 0 AND 100)
);

CREATE TABLE public.probies (
    id_anggota character(10) NOT NULL,
    batch_probation character varying(20) NOT NULL,
    status_lulus character(1) NOT NULL,
    id_mentor character(10),
    PRIMARY KEY (id_anggota),
    FOREIGN KEY (id_anggota) REFERENCES public.anggota(id_anggota) ON DELETE CASCADE,
    FOREIGN KEY (id_mentor) REFERENCES public.anggota_tetap(id_anggota) ON DELETE SET NULL,
    CONSTRAINT probies_status_lulus_check CHECK (status_lulus IN ('Y', 'N'))
);

-- Unique constraint on email
ALTER TABLE public.anggota ADD CONSTRAINT anggota_email_key UNIQUE (email);

-- 02: Add auth_user_id to anggota (for Supabase Auth linking)
-- ============================================================
ALTER TABLE public.anggota
ADD COLUMN IF NOT EXISTS auth_user_id uuid UNIQUE;

CREATE INDEX IF NOT EXISTS idx_anggota_auth_user_id ON public.anggota(auth_user_id);

-- 03: Row Level Security policies (read-only for authenticated)
-- ============================================================
ALTER TABLE public.anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anggota_tetap ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.probies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proyek ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverable ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penugasan_anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluasi_kinerja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.klien ENABLE ROW LEVEL SECURITY;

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

-- 04: Realtime publication
-- ============================================================
DROP PUBLICATION IF EXISTS supabase_realtime;
CREATE PUBLICATION supabase_realtime FOR TABLE
  public.proyek,
  public.deliverable,
  public.penugasan_anggota;

-- 05: Business rule triggers (adapted to original schema)
-- ============================================================

-- 5.1: Max 2 active projects per member
CREATE OR REPLACE FUNCTION public.check_max_active_projects()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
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
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_max_active_projects ON public.penugasan_anggota;
CREATE TRIGGER trigger_max_active_projects
BEFORE INSERT OR UPDATE ON public.penugasan_anggota
FOR EACH ROW EXECUTE FUNCTION public.check_max_active_projects();

-- 5.2: Deliverable only for Active projects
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

-- 5.3: Evaluator must be assigned to project (uses composite PK on penugasan_anggota)
CREATE OR REPLACE FUNCTION public.check_evaluation_member_assigned()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.penugasan_anggota
    WHERE id_proyek = NEW.id_proyek
      AND id_anggota = NEW.id_anggota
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

-- 06: Dashboard RPC (uses original column names)
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_dashboard_metrics()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  result jsonb;
  recent_projects jsonb;
  upcoming_deadlines jsonb;
BEGIN
  SELECT jsonb_agg(jsonb_build_object(
    'id_proyek', id_proyek::text,
    'nama_proyek', nama_proyek,
    'status_proyek', status_proyek::text,
    'tanggal_mulai', tanggal_mulai,
    'tanggal_selesai', tanggal_selesai
  ) ORDER BY tanggal_mulai DESC) INTO recent_projects
  FROM (SELECT * FROM public.proyek ORDER BY tanggal_mulai DESC LIMIT 5) sub;

  SELECT jsonb_agg(jsonb_build_object(
    'id_deliverable', id_deliverable,
    'nama_tugas', nama_tugas,
    'tenggat_waktu', tenggat_waktu,
    'status_tugas', status_tugas::text,
    'id_proyek', id_proyek::text
  ) ORDER BY tenggat_waktu ASC) INTO upcoming_deadlines
  FROM (SELECT * FROM public.deliverable
        WHERE status_tugas IN ('To Do', 'In Progress') AND tenggat_waktu IS NOT NULL
        ORDER BY tenggat_waktu ASC LIMIT 5) sub;

  SELECT jsonb_build_object(
    'total_anggota', (SELECT count(*) FROM public.anggota),
    'total_proyek', (SELECT count(*) FROM public.proyek),
    'active_proyek', (SELECT count(*) FROM public.proyek WHERE status_proyek = 'Active'),
    'total_deliverable', (SELECT count(*) FROM public.deliverable),
    'pending_deliverable', (SELECT count(*) FROM public.deliverable WHERE status_tugas IN ('To Do', 'In Progress')),
    'total_evaluasi', (SELECT count(*) FROM public.evaluasi_kinerja),
    'avg_score', (SELECT COALESCE(round(avg(skor_kinerja)::numeric, 1), 0) FROM public.evaluasi_kinerja),
    'recent_projects', COALESCE(recent_projects, '[]'::jsonb),
    'upcoming_deadlines', COALESCE(upcoming_deadlines, '[]'::jsonb)
  ) INTO result;
  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_dashboard_metrics() TO authenticated;

-- 07: Seed data (from original dump)
-- ============================================================
-- Triggers disabled during seed to avoid rule conflicts with historical data
ALTER TABLE public.deliverable DISABLE TRIGGER USER;
ALTER TABLE public.penugasan_anggota DISABLE TRIGGER USER;
ALTER TABLE public.evaluasi_kinerja DISABLE TRIGGER USER;
INSERT INTO public.klien (id_klien, nama_organisasi, jenis_organisasi, kontak_person, email, alamat) VALUES
('KLN01     ', 'PT Kopi Riset', 'UMKM', 'Rizky (Project Manager)', 'rizky@kopiriset.co.id', 'Jl. Sudirman No. 45, Jakarta'),
('KLN02     ', 'Yayasan IPB Care', 'NPO', 'Siti (Program Director)', 'siti@ipbcare.org.id', 'Kampus IPB, Bogor'),
('KLN03     ', 'PT Digital Strategi', 'Social Enterprise', 'Budi (CTO)', 'budi@digitalstrat.id', 'Eastlink Building, SCBD'),
('KLN04     ', 'CV Maju Mundur Berdagang', 'UMKM', NULL, 'admin@maju-mundur.id', 'Kawasan Industri Blekutu, Bekasi'),
('KLN05     ', 'Yayasan Ramah Lingkungan', 'NPO', 'Dewi (Co-Founder)', 'dewi@ramahlingkungan.org', 'Perumahan Cibubur, Jakarta');

INSERT INTO public.anggota (id_anggota, nama, email, no_hp, tanggal_bergabung) VALUES
('A001      ', 'Nizar Adi Saputra', 'nizar@visceralll.com', '+62 812 3456 7890', '2026-11-16'),
('A002      ', 'Kanaya Mutia Rasya', 'kanaya@ipb.ac.id', '+62 813 9876 5432', '2026-11-16'),
('A003      ', 'Muhammad Dhimas Yudistira', 'dhimas@techward.id', '+62 815 1111 2222', '2026-11-16'),
('A004      ', 'Dina Putri', 'dina@akademik.sinau.id', '+62 817 3333 4444', '2026-11-16'),
('A005      ', 'Ardi Pratama', 'ardi@startup.cc', '+62 819 5555 6666', '2026-11-16'),
('A006      ', 'Rani Puspita', 'rani@ipb.ac.id', '+62 811 1000 0006', '2026-11-16'),
('A007      ', 'Fajar Nugraha', 'fajar@ipb.ac.id', '+62 811 1000 0007', '2026-11-16'),
('A008      ', 'Salsa Putri', 'salsa@ipb.ac.id', '+62 811 1000 0008', '2026-11-16'),
('A009      ', 'Rizal Akbar', 'rizal@ipb.ac.id', '+62 811 1000 0009', '2026-11-16'),
('A010      ', 'Nadia Permata', 'nadia@ipb.ac.id', '+62 811 1000 0010', '2026-11-16'),
('A011      ', 'Raka Firmansyah', 'raka@ipb.ac.id', '+62 811 1000 0011', '2026-11-16'),
('A012      ', 'Maya Safitri', 'maya@ipb.ac.id', '+62 811 1000 0012', '2026-11-16'),
('A013      ', 'Ilham Prakoso', 'ilham@ipb.ac.id', '+62 811 1000 0013', '2026-11-16'),
('A014      ', 'Alya Rahma', 'alya@ipb.ac.id', '+62 811 1000 0014', '2026-11-16'),
('A015      ', 'Bagas Wijaya', 'bagas@ipb.ac.id', '+62 811 1000 0015', '2026-11-16');

INSERT INTO public.anggota_tetap (id_anggota, jabatan_functional, tingkat_keahlian) VALUES
('A001      ', 'Senior Consultant', 'Expert'),
('A002      ', 'Project Leader', 'Senior'),
('A003      ', 'Director', 'Lead'),
('A004      ', 'Consultant', 'Mid'),
('A005      ', 'Consultant', 'Mid'),
('A006      ', 'Consultant', 'Junior'),
('A007      ', 'Consultant', 'Junior');

INSERT INTO public.probies (id_anggota, batch_probation, status_lulus, id_mentor) VALUES
('A006      ', 'Batch-1-2026', 'N', 'A001      '),
('A007      ', 'Batch-1-2026', 'N', 'A002      '),
('A008      ', 'Batch-2-2026', 'Y', 'A003      '),
('A009      ', 'Batch-2-2026', 'N', 'A003      '),
('A010      ', 'Batch-3-2026', 'N', 'A004      '),
('A011      ', 'Batch-3-2026', 'N', 'A005      '),
('A012      ', 'Batch-3-2026', 'Y', 'A006      '),
('A013      ', 'Batch-3-2026', 'N', 'A007      ');

INSERT INTO public.proyek (id_proyek, nama_proyek, tanggal_mulai, tanggal_selesai, status_proyek, id_klien) VALUES
('PRJ001    ', 'Kopi Riset - Market Research', '2026-10-01', '2026-10-31', 'Active              ', 'KLN01     '),
('PRJ002    ', 'Strategy IPB Care - Sustainability', '2026-10-05', NULL, 'Active              ', 'KLN02     '),
('PRJ003    ', 'Digital Strategi - Cloud Migration', '2026-09-01', '2026-11-15', 'Under Review        ', 'KLN03     '),
('PRJ004    ', 'Maju Mundur - Logistics System', '2026-11-01', '2026-12-15', 'Proposed            ', 'KLN04     '),
('PRJ005    ', 'Ramah Lingkungan - P4S Training', '2026-09-20', '2026-10-10', 'Completed           ', 'KLN05     ');

INSERT INTO public.deliverable (id_proyek, id_deliverable, nama_tugas, tenggat_waktu, status_tugas) VALUES
('PRJ001    ', 1, 'Riset Kompetitor', '2026-10-10', 'Completed           '),
('PRJ001    ', 2, 'Survei Konsumen', '2026-10-20', 'In Progress         '),
('PRJ001    ', 3, 'Template Laporan', '2026-10-25', 'To Do               '),
('PRJ002    ', 1, 'Audit Media Sosial', '2026-10-12', 'Completed           '),
('PRJ002    ', 2, 'Q&A Draft', '2026-10-22', 'To Do               '),
('PRJ001    ', 4, 'Analisis Harga', '2026-10-28', 'In Progress         '),
('PRJ002    ', 3, 'Strategi Konten', '2026-10-30', 'To Do               '),
('PRJ003    ', 1, 'Peta Arsitektur Cloud', '2026-11-01', 'To Do               '),
('PRJ003    ', 2, 'Rencana Migrasi', '2026-11-10', 'To Do               ');

INSERT INTO public.penugasan_anggota (id_anggota, id_proyek, peran) VALUES
('A001      ', 'PRJ001    ', 'Project Leader'),
('A002      ', 'PRJ001    ', 'Consultant'),
('A003      ', 'PRJ001    ', 'Consultant'),
('A004      ', 'PRJ001    ', 'Consultant'),
('A005      ', 'PRJ001    ', 'Consultant'),
('A003      ', 'PRJ002    ', 'Project Leader'),
('A004      ', 'PRJ002    ', 'Consultant'),
('A005      ', 'PRJ002    ', 'Consultant'),
('A001      ', 'PRJ003    ', 'Project Leader'),
('A006      ', 'PRJ003    ', 'Consultant'),
('A002      ', 'PRJ004    ', 'Project Leader'),
('A003      ', 'PRJ004    ', 'Consultant'),
('A004      ', 'PRJ005    ', 'Consultant');

INSERT INTO public.evaluasi_kinerja (skor_kinerja, catatan_review, tanggal_evaluasi, id_anggota, id_proyek) VALUES
(85, 'Perkembangan konsisten, perlu lebih agresif dalam komunikasi dengan klien', '2026-10-15', 'A001      ', 'PRJ001    '),
(92, 'Kinerja sangat solid, sangat direkomendasikan menjadi Consultant tetap', '2026-10-16', 'A002      ', 'PRJ001    '),
(90, 'Hasil laporan rapi, ide lain bagus', '2026-10-13', 'A003      ', 'PRJ002    '),
(88, 'Bisnis case mudah, delivery bagus, sedikit belum matang di presentasi', '2026-10-18', 'A004      ', 'PRJ001    '),
(87, 'Analisis kebutuhan klien jelas dan terstruktur', '2026-10-20', 'A005      ', 'PRJ002    ');

-- Restore business triggers after importing historical seed rows
ALTER TABLE public.deliverable ENABLE TRIGGER USER;
ALTER TABLE public.penugasan_anggota ENABLE TRIGGER USER;
ALTER TABLE public.evaluasi_kinerja ENABLE TRIGGER USER;

-- Set sequence value
SELECT pg_catalog.setval('public.evaluasi_kinerja_id_evaluasi_seq', 5, true);

-- ============================================================
-- After running:
-- 1. Enable Realtime in Dashboard → Replication → supabase_realtime
-- 2. Verify: SELECT * FROM public.get_dashboard_metrics();
-- 3. Update TypeScript types to match this schema (char(10) padded IDs, original column names)
-- ============================================================