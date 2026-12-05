-- Migration 06: RPC function get_dashboard_metrics()
-- Returns aggregated dashboard metrics in a single JSON object

CREATE OR REPLACE FUNCTION public.get_dashboard_metrics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'total_anggota', (SELECT COUNT(*) FROM public.anggota),
    'total_proyek', (SELECT COUNT(*) FROM public.proyek),
    'total_klien', (SELECT COUNT(*) FROM public.klien),
    'total_deliverable', (SELECT COUNT(*) FROM public.deliverable),
    'total_evaluasi', (SELECT COUNT(*) FROM public.evaluasi_kinerja),
    'proyek_aktif', (SELECT COUNT(*) FROM public.proyek WHERE status_proyek = 'Active'),
    'proyek_completed', (SELECT COUNT(*) FROM public.proyek WHERE status_proyek = 'Completed'),
    'proyek_proposed', (SELECT COUNT(*) FROM public.proyek WHERE status_proyek = 'Proposed'),
    'proyek_under_review', (SELECT COUNT(*) FROM public.proyek WHERE status_proyek = 'Under Review'),
    'deliverable_todo', (SELECT COUNT(*) FROM public.deliverable WHERE status_tugas = 'To Do'),
    'deliverable_in_progress', (SELECT COUNT(*) FROM public.deliverable WHERE status_tugas = 'In Progress'),
    'deliverable_completed', (SELECT COUNT(*) FROM public.deliverable WHERE status_tugas = 'Completed'),
    'anggota_tetap', (SELECT COUNT(*) FROM public.anggota_tetap),
    'probies_lulus', (SELECT COUNT(*) FROM public.probies WHERE status_lulus = 'Y'),
    'probies_belum_lulus', (SELECT COUNT(*) FROM public.probies WHERE status_lulus = 'N'),
    'proyek_terbaru', (
      SELECT jsonb_agg(jsonb_build_object(
        'id_proyek', p.id_proyek,
        'nama_proyek', p.nama_proyek,
        'status_proyek', p.status_proyek,
        'nama_organisasi', k.nama_organisasi,
        'tugas', d.total_tugas,
        'selesai', d.selesai_tugas,
        'tim', pa.tim_count
      ) ORDER BY p.tanggal_mulai DESC)
      FROM (
        SELECT * FROM public.proyek
        ORDER BY tanggal_mulai DESC
        LIMIT 8
      ) p
      LEFT JOIN public.klien k ON p.id_klien = k.id_klien
      LEFT JOIN (
        SELECT id_proyek, COUNT(*) as total_tugas,
               COUNT(*) FILTER (WHERE status_tugas = 'Completed') as selesai_tugas
        FROM public.deliverable
        GROUP BY id_proyek
      ) d ON p.id_proyek = d.id_proyek
      LEFT JOIN (
        SELECT id_proyek, COUNT(*) as tim_count
        FROM public.penugasan_anggota
        GROUP BY id_proyek
      ) pa ON p.id_proyek = pa.id_proyek
    ),
    'tenggat_mendatang', (
      SELECT jsonb_agg(jsonb_build_object(
        'id_deliverable', d.id_deliverable,
        'nama_tugas', d.nama_tugas,
        'tenggat_waktu', d.tenggat_waktu,
        'status_tugas', d.status_tugas,
        'nama_proyek', p.nama_proyek
      ) ORDER BY d.tenggat_waktu ASC NULLS LAST)
      FROM public.deliverable d
      JOIN public.proyek p ON d.id_proyek = p.id_proyek
      WHERE d.status_tugas <> 'Completed'
        AND d.tenggat_waktu IS NOT NULL
      ORDER BY d.tenggat_waktu ASC
      LIMIT 6
    )
  ) INTO result;

  RETURN result;
END;
$$;

-- Grant execute to authenticated role (read-only in Milestone 1)
GRANT EXECUTE ON FUNCTION public.get_dashboard_metrics() TO authenticated;

COMMENT ON FUNCTION public.get_dashboard_metrics() IS 'Returns aggregated dashboard metrics for operational dashboard. Used by Next.js server component.';