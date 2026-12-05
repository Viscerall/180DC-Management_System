-- Jalankan sekali di Supabase SQL Editor untuk mengganti RPC yang error.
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
  FROM (
    SELECT * FROM public.deliverable
    WHERE status_tugas IN ('To Do', 'In Progress') AND tenggat_waktu IS NOT NULL
    ORDER BY tenggat_waktu ASC LIMIT 5
  ) sub;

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

SELECT public.get_dashboard_metrics();
