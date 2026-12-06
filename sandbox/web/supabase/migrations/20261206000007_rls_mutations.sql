-- Migration 07: izin tulis (INSERT/UPDATE/DELETE) untuk anggota yang tertaut.
-- Desain: setiap user login yang tertaut ke baris anggota (auth_user_id) boleh mengelola semua data.
-- Tidak ada service role dan tidak ada konsep admin. Kebijakan baca (SELECT) dari migrasi 02 tidak diubah.

-- 1. Fungsi pemeriksa. SECURITY DEFINER agar tidak terkena RLS tabel anggota dan tidak rekursif.
CREATE OR REPLACE FUNCTION public.is_member()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.anggota WHERE auth_user_id = (SELECT auth.uid())
  )
$$;

REVOKE ALL ON FUNCTION public.is_member() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_member() TO authenticated;

-- 2. Kebijakan tulis untuk 7 tabel (semua selain anggota).
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'klien', 'proyek', 'anggota_tetap', 'probies',
    'penugasan_anggota', 'deliverable', 'evaluasi_kinerja'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "member_write_%1$s" ON public.%1$I', t);
    EXECUTE format(
      'CREATE POLICY "member_write_%1$s" ON public.%1$I FOR ALL TO authenticated USING (public.is_member()) WITH CHECK (public.is_member())',
      t
    );
  END LOOP;
END $$;

-- 3. Tabel anggota: tambah dan ubah semua baris, hapus semua baris kecuali baris sendiri.
DROP POLICY IF EXISTS "member_insert_anggota" ON public.anggota;
DROP POLICY IF EXISTS "member_update_anggota" ON public.anggota;
DROP POLICY IF EXISTS "member_delete_anggota" ON public.anggota;

CREATE POLICY "member_insert_anggota" ON public.anggota
  FOR INSERT TO authenticated WITH CHECK (public.is_member());

CREATE POLICY "member_update_anggota" ON public.anggota
  FOR UPDATE TO authenticated USING (public.is_member()) WITH CHECK (public.is_member());

CREATE POLICY "member_delete_anggota" ON public.anggota
  FOR DELETE TO authenticated
  USING (public.is_member() AND auth_user_id IS DISTINCT FROM (SELECT auth.uid()));

-- 4. Lindungi auth_user_id: lewat API (role authenticated) kolom ini tidak boleh diisi atau diubah.
--    Penautan akun tetap dilakukan lewat SQL Editor atau migrasi (role postgres).
CREATE OR REPLACE FUNCTION public.protect_auth_user_id()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated' THEN
    IF TG_OP = 'INSERT' AND NEW.auth_user_id IS NOT NULL THEN
      RAISE EXCEPTION 'auth_user_id tidak boleh diisi dari aplikasi';
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.auth_user_id IS DISTINCT FROM OLD.auth_user_id THEN
      RAISE EXCEPTION 'auth_user_id tidak boleh diubah dari aplikasi';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_auth_user_id ON public.anggota;
CREATE TRIGGER trg_protect_auth_user_id
  BEFORE INSERT OR UPDATE ON public.anggota
  FOR EACH ROW EXECUTE FUNCTION public.protect_auth_user_id();