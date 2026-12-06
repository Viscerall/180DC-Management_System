import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import EditDeliverableForm from "./EditDeliverableForm";

interface Deliverable {
  id_deliverable: number;
  id_proyek: string;
  nama_tugas: string;
  tenggat_waktu: string | null;
  status_tugas: string;
}

interface Project {
  id_proyek: string;
  nama_proyek: string;
}

async function getDeliverable(id_deliverable: number): Promise<Deliverable | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("deliverable").select("*").eq("id_deliverable", id_deliverable).single();
  if (error || !data) return null;
  return data as Deliverable;
}

async function getProyekList(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  if (error) return [];
  return (data as Project[]) ?? [];
}

interface EditDeliverablePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditDeliverablePage({ params }: EditDeliverablePageProps) {
  const { id } = await params;
  const [deliverable, proyekList] = await Promise.all([getDeliverable(parseInt(id, 10)), getProyekList()]);

  if (!deliverable) notFound();

  return <EditDeliverableForm deliverable={deliverable} proyekList={proyekList} id={id} />;
}