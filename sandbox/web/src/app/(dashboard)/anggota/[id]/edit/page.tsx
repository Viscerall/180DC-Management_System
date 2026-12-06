import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditAnggotaForm from "./EditAnggotaForm";

interface Member {
  id_anggota: string;
  nama: string;
  email: string;
  no_hp: string | null;
  tanggal_bergabung: string;
  auth_user_id: string | null;
  anggota_tetap?: { jabatan_functional: string; tingkat_keahlian: string } | null;
  probies?: { batch_probation: string; status_lulus: string } | null;
}

async function getMember(id_anggota: string): Promise<Member | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("anggota")
    .select("*, anggota_tetap ( jabatan_functional, tingkat_keahlian ), probies ( batch_probation, status_lulus )")
    .eq("id_anggota", id_anggota)
    .single();
  if (error || !data) return null;
  return data as Member;
}

interface EditAnggotaPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAnggotaPage({ params }: EditAnggotaPageProps) {
  const { id } = await params;
  const member = await getMember(id);

  if (!member) notFound();

  return <EditAnggotaForm member={member} id={id} />;
}
