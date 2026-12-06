import { createClient } from "@/lib/supabase/server";
import CreateDeliverableForm from "./CreateDeliverableForm";

interface Proyek {
  id_proyek: string;
  nama_proyek: string;
}

async function getProyekList(): Promise<Proyek[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  if (error) return [];
  return data as Proyek[];
}

export default async function CreateDeliverablePage() {
  const proyekList = await getProyekList();
  return <CreateDeliverableForm proyekList={proyekList} />;
}