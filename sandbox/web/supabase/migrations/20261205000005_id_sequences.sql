-- Migration 05: Formatted ID sequences and defaults
-- Format: A001, PRJ001, KLN01. Existing IDs are preserved; new IDs use sequences.

CREATE SEQUENCE IF NOT EXISTS public.anggota_id_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS public.proyek_id_seq START WITH 1;
CREATE SEQUENCE IF NOT EXISTS public.klien_id_seq START WITH 1;

-- Initialize sequences from the highest numeric suffix currently in each table.
SELECT setval('public.anggota_id_seq', GREATEST(COALESCE((SELECT MAX(NULLIF(regexp_replace(trim(id_anggota), '\\D', '', 'g'), '')::bigint) FROM public.anggota), 0), 1), COALESCE((SELECT MAX(NULLIF(regexp_replace(trim(id_anggota), '\\D', '', 'g'), '')::bigint) FROM public.anggota), 0) > 0);
SELECT setval('public.proyek_id_seq', GREATEST(COALESCE((SELECT MAX(NULLIF(regexp_replace(trim(id_proyek), '\\D', '', 'g'), '')::bigint) FROM public.proyek), 0), 1), COALESCE((SELECT MAX(NULLIF(regexp_replace(trim(id_proyek), '\\D', '', 'g'), '')::bigint) FROM public.proyek), 0) > 0);
SELECT setval('public.klien_id_seq', GREATEST(COALESCE((SELECT MAX(NULLIF(regexp_replace(trim(id_klien), '\\D', '', 'g'), '')::bigint) FROM public.klien), 0), 1), COALESCE((SELECT MAX(NULLIF(regexp_replace(trim(id_klien), '\\D', '', 'g'), '')::bigint) FROM public.klien), 0) > 0);

CREATE OR REPLACE FUNCTION public.generate_formatted_id()
RETURNS TRIGGER AS $$
DECLARE
  seq_name TEXT;
  prefix TEXT;
  width INTEGER;
  next_value BIGINT;
BEGIN
  IF TG_TABLE_NAME = 'anggota' AND (NEW.id_anggota IS NULL OR trim(NEW.id_anggota) = '') THEN
    seq_name := 'public.anggota_id_seq'; prefix := 'A'; width := 3;
    next_value := nextval(seq_name);
    NEW.id_anggota := prefix || lpad(next_value::text, width, '0');
  ELSIF TG_TABLE_NAME = 'proyek' AND (NEW.id_proyek IS NULL OR trim(NEW.id_proyek) = '') THEN
    seq_name := 'public.proyek_id_seq'; prefix := 'PRJ'; width := 3;
    next_value := nextval(seq_name);
    NEW.id_proyek := prefix || lpad(next_value::text, width, '0');
  ELSIF TG_TABLE_NAME = 'klien' AND (NEW.id_klien IS NULL OR trim(NEW.id_klien) = '') THEN
    seq_name := 'public.klien_id_seq'; prefix := 'KLN'; width := 2;
    next_value := nextval(seq_name);
    NEW.id_klien := prefix || lpad(next_value::text, width, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_generate_anggota_id
  BEFORE INSERT ON public.anggota
  FOR EACH ROW EXECUTE FUNCTION public.generate_formatted_id();

CREATE OR REPLACE TRIGGER trg_generate_proyek_id
  BEFORE INSERT ON public.proyek
  FOR EACH ROW EXECUTE FUNCTION public.generate_formatted_id();

CREATE OR REPLACE TRIGGER trg_generate_klien_id
  BEFORE INSERT ON public.klien
  FOR EACH ROW EXECUTE FUNCTION public.generate_formatted_id();

-- Make formatted IDs optional at insert time; the trigger generates them.
ALTER TABLE public.anggota ALTER COLUMN id_anggota SET DEFAULT '';
ALTER TABLE public.proyek ALTER COLUMN id_proyek SET DEFAULT '';
ALTER TABLE public.klien ALTER COLUMN id_klien SET DEFAULT '';
