-- Migration 02: Row Level Security Policies
-- Authenticated read-only for Milestone 1; mutations blocked
-- Admin operations use service role (bypasses RLS)

-- Enable RLS on all tables
ALTER TABLE public.anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anggota_tetap ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.probies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proyek ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverable ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penugasan_anggota ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluasi_kinerja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.klien ENABLE ROW LEVEL SECURITY;

-- Policy: Authenticated users can read all anggota
CREATE POLICY "authenticated_read_anggota" ON public.anggota
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all anggota_tetap
CREATE POLICY "authenticated_read_anggota_tetap" ON public.anggota_tetap
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all probies
CREATE POLICY "authenticated_read_probies" ON public.probies
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all proyek
CREATE POLICY "authenticated_read_proyek" ON public.proyek
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all deliverable
CREATE POLICY "authenticated_read_deliverable" ON public.deliverable
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all penugasan_anggota
CREATE POLICY "authenticated_read_penugasan_anggota" ON public.penugasan_anggota
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all evaluasi_kinerja
CREATE POLICY "authenticated_read_evaluasi_kinerja" ON public.evaluasi_kinerja
  FOR SELECT TO authenticated USING (true);

-- Policy: Authenticated users can read all klien
CREATE POLICY "authenticated_read_klien" ON public.klien
  FOR SELECT TO authenticated USING (true);

-- No INSERT/UPDATE/DELETE policies for authenticated role in Milestone 1
-- Mutations require service role (admin operations only)
-- Future: Add role-based policies when role system is implemented