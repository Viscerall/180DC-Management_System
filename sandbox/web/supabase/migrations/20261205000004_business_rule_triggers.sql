-- Migration 04: Business Rule Triggers
-- Enforces rules 2 (max 2 active projects), 5 (delivery only for active projects), 7 (evaluation only for assigned members)

-- Rule 2: Maximum 2 active projects per member
CREATE OR REPLACE FUNCTION public.check_max_active_projects()
RETURNS TRIGGER AS $$
DECLARE
  active_count INTEGER;
  active_project_ids TEXT[];
BEGIN
  -- Get all active project IDs
  SELECT ARRAY_AGG(id_proyek) INTO active_project_ids
  FROM public.proyek
  WHERE status_proyek = 'Active';

  IF NEW.id_proyek = ANY(active_project_ids) THEN
    -- Count existing assignments for this member on active projects
    SELECT COUNT(*) INTO active_count
    FROM public.penugasan_anggota
    WHERE id_anggota = NEW.id_anggota
      AND id_proyek = ANY(active_project_ids);

    IF active_count >= 2 THEN
      RAISE EXCEPTION 'Anggota % sudah mengikuti % proyek Active (maksimal 2).',
        NEW.id_anggota, active_count;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_max_active_projects
  BEFORE INSERT ON public.penugasan_anggota
  FOR EACH ROW
  EXECUTE FUNCTION public.check_max_active_projects();

-- Rule 5: Deliverable only for active projects
CREATE OR REPLACE FUNCTION public.check_deliverable_project_active()
RETURNS TRIGGER AS $$
DECLARE
  project_status TEXT;
BEGIN
  SELECT status_proyek INTO project_status
  FROM public.proyek
  WHERE id_proyek = NEW.id_proyek;

  IF project_status IS NULL THEN
    RAISE EXCEPTION 'Proyek % tidak ditemukan.', NEW.id_proyek;
  END IF;

  IF TRIM(project_status) <> 'Active' THEN
    RAISE EXCEPTION 'Deliverable hanya dapat dibuat untuk proyek berstatus Active. Status saat ini: %',
      TRIM(project_status);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_deliverable_project_active
  BEFORE INSERT ON public.deliverable
  FOR EACH ROW
  EXECUTE FUNCTION public.check_deliverable_project_active();

-- Rule 7: Evaluation only for members assigned to the project
CREATE OR REPLACE FUNCTION public.check_evaluation_member_assigned()
RETURNS TRIGGER AS $$
DECLARE
  is_assigned BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM public.penugasan_anggota
    WHERE id_anggota = NEW.id_anggota
      AND id_proyek = NEW.id_proyek
  ) INTO is_assigned;

  IF NOT is_assigned THEN
    RAISE EXCEPTION 'Evaluasi hanya dapat diberikan kepada anggota yang tercantum dalam penugasan proyek %.',
      NEW.id_proyek;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_evaluation_member_assigned
  BEFORE INSERT ON public.evaluasi_kinerja
  FOR EACH ROW
  EXECUTE FUNCTION public.check_evaluation_member_assigned();

-- Bonus: Prevent duplicate penugasan (member + project combo)
CREATE OR REPLACE FUNCTION public.check_no_duplicate_penugasan()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.penugasan_anggota
    WHERE id_anggota = NEW.id_anggota
      AND id_proyek = NEW.id_proyek
  ) THEN
    RAISE EXCEPTION 'Anggota % sudah ditugaskan pada proyek %.',
      NEW.id_anggota, NEW.id_proyek;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_no_duplicate_penugasan
  BEFORE INSERT ON public.penugasan_anggota
  FOR EACH ROW
  EXECUTE FUNCTION public.check_no_duplicate_penugasan();