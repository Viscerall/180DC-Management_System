-- Migration 03: Realtime Publication
-- Only proyek, deliverable, penugasan_anggota tables for realtime subscriptions

-- Create publication for realtime
CREATE PUBLICATION supabase_realtime FOR TABLE public.proyek, public.deliverable, public.penugasan_anggota;

-- Enable realtime on specific tables
-- Note: Supabase CLI manages this; for production use the dashboard
-- For local dev with `supabase start`, this publication is automatically used

COMMENT ON PUBLICATION supabase_realtime IS 'Realtime publication for operational dashboard: proyek, deliverable, penugasan_anggota';