import { createClient } from "@/lib/supabase/server";
import CreatePenugasanForm from "./CreatePenugasanForm";

interface Proyek {
  id_proyek: string;
  nama_proyek: string;
}

interface Anggota {
  id_anggota: string;
  nama: string;
  email: string;
}

async function getProyekList(): Promise<Proyek[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  if (error) return [];
  return data as Proyek[];
}

async function getAnggotaList(): Promise<Anggota[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("anggota").select("id_anggota, nama, email").order("nama");
  if (error) return [];
  return data as Anggota[];
}

export default async function CreatePenugasanPage() {
  const [proyekList, anggotaList] = await Promise.all([getProyekList(), getAnggotaList()]);
  return <CreatePenugasanForm proyekList={proyekList} anggotaList={anggotaList} />;
}