import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditPenugasanForm from "./EditPenugasanForm";

interface Penugasan {
  id_anggota: string;
  id_proyek: string;
  peran: string;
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

async function getPenugasan(id_anggota: string, id_proyek: string): Promise<Penugasan | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("penugasan_anggota").select("*").eq("id_anggota", id_anggota).eq("id_proyek", id_proyek).single();
  if (error || !data) return null;
  return data as Penugasan;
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

interface EditPenugasanPageProps {
  params: Promise<{ id_anggota: string; id_proyek: string }>;
}

export default async function EditPenugasanPage({ params }: EditPenugasanPageProps) {
  const { id_anggota, id_proyek } = await params;
  const [penugasan, proyekList, anggotaList] = await Promise.all([
    getPenugasan(id_anggota, id_proyek),
    getProyekList(),
    getAnggotaList(),
  ]);

  if (!penugasan) notFound();

  return <EditPenugasanForm penugasan={penugasan} proyekList={proyekList} anggotaList={anggotaList} idAnggota={id_anggota} idProyek={id_proyek} />;
}