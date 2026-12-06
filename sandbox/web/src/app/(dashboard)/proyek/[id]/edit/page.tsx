import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditProyekForm from "./EditProyekForm";

interface Project {
  id_proyek: string;
  id_klien: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai: string | null;
  status_proyek: string;
}

interface Klien {
  id_klien: string;
  nama_organisasi: string;
  jenis_organisasi: string;
}

async function getProject(id_proyek: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("*").eq("id_proyek", id_proyek).single();
  if (error || !data) return null;
  return data as Project;
}

async function getKlienList(): Promise<Klien[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("klien").select("id_klien, nama_organisasi, jenis_organisasi").order("id_klien");
  if (error) return [];
  return data as Klien[];
}

interface EditProyekPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProyekPage({ params }: EditProyekPageProps) {
  const { id } = await params;
  const [project, klienList] = await Promise.all([getProject(id), getKlienList()]);

  if (!project) notFound();

  return <EditProyekForm project={project} klienList={klienList} id={id} />;
}
