-- Migration 01: Add auth_user_id to anggota table
-- Links Supabase Auth users to anggota records for invite-only authentication

ALTER TABLE public.anggota
ADD COLUMN IF NOT EXISTS auth_user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL;

-- Index for fast lookup by auth_user_id
CREATE INDEX IF NOT EXISTS idx_anggota_auth_user_id ON public.anggota(auth_user_id);

-- Backfill: link existing anggota to auth.users by email (case-insensitive)
-- This assumes auth.users already exist with matching emails
UPDATE public.anggota a
SET auth_user_id = u.id
FROM auth.users u
WHERE a.auth_user_id IS NULL
  AND lower(a.email) = lower(u.email);

-- Comment for documentation
COMMENT ON COLUMN public.anggota.auth_user_id IS 'Links to auth.users for invite-only authentication. Set by admin during provisioning.';