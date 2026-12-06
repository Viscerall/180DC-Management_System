import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditEvaluasiForm from "./EditEvaluasiForm";

interface Evaluasi {
  id_evaluasi: number;
  id_proyek: string;
  id_anggota: string;
  skor_kinerja: number;
  catatan_review: string | null;
  tanggal_evaluasi: string;
}

interface Project {
  id_proyek: string;
  nama_proyek: string;
}

interface Member {
  id_anggota: string;
  nama: string;
  email: string;
}

async function getEvaluasi(id_evaluasi: number): Promise<Evaluasi | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("evaluasi_kinerja").select("*").eq("id_evaluasi", id_evaluasi).single();
  if (error || !data) return null;
  return data as Evaluasi;
}

async function getProyekList(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  if (error) return [];
  return (data as Project[]) ?? [];
}

async function getAnggotaList(): Promise<Member[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("anggota").select("id_anggota, nama, email").order("nama");
  if (error) return [];
  return (data as Member[]) ?? [];
}

interface EditEvaluasiPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditEvaluasiPage({ params }: EditEvaluasiPageProps) {
  const { id } = await params;
  const [evaluasi, proyekList, anggotaList] = await Promise.all([
    getEvaluasi(parseInt(id, 10)),
    getProyekList(),
    getAnggotaList(),
  ]);

  if (!evaluasi) notFound();

  return <EditEvaluasiForm evaluasi={evaluasi} proyekList={proyekList} anggotaList={anggotaList} id={id} />;
}