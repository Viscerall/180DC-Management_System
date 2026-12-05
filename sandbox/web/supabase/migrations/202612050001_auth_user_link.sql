-- Link Supabase Auth users to existing organization members.
-- Safe to apply once; does not create auth accounts or assign users automatically.
ALTER TABLE public.anggota
  ADD COLUMN IF NOT EXISTS auth_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS anggota_auth_user_id_unique
  ON public.anggota (auth_user_id)
  WHERE auth_user_id IS NOT NULL;

COMMENT ON COLUMN public.anggota.auth_user_id IS
  'Supabase Auth user linked by an administrator; null until provisioned.';
