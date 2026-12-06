import { createClient } from "@/lib/supabase/server";
import CreateProyekForm from "./CreateProyekForm";

interface Klien {
  id_klien: string;
  nama_organisasi: string;
  jenis_organisasi: string;
}

async function getKlienList(): Promise<Klien[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("klien").select("id_klien, nama_organisasi, jenis_organisasi").order("id_klien");
  if (error) return [];
  return data as Klien[];
}

export default async function CreateProyekPage() {
  const klienList = await getKlienList();
  return <CreateProyekForm klienList={klienList} />;
}
