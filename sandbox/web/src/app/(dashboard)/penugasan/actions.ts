"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPenugasan(formData: FormData) {
  const supabase = await createClient();

  const id_proyek = formData.get("id_proyek") as string;
  const id_anggota = formData.get("id_anggota") as string;
  const peran = formData.get("peran") as string;

  if (!id_proyek) throw new Error("Proyek wajib dipilih.");
  if (!id_anggota) throw new Error("Anggota wajib dipilih.");
  if (!peran.trim()) throw new Error("Peran wajib diisi.");

  const { error } = await supabase.from("penugasan_anggota").insert({
    id_proyek,
    id_anggota,
    peran: peran.trim(),
  });

  if (error) throw new Error("Gagal menyimpan: " + error.message);

  revalidatePath("/penugasan");
  revalidatePath(`/proyek/${id_proyek}`);
  redirect("/penugasan");
}

export async function updatePenugasan(id_anggota: string, id_proyek: string, formData: FormData) {
  const supabase = await createClient();

  const new_id_proyek = formData.get("id_proyek") as string;
  const new_id_anggota = formData.get("id_anggota") as string;
  const peran = formData.get("peran") as string;

  if (!new_id_proyek) throw new Error("Proyek wajib dipilih.");
  if (!new_id_anggota) throw new Error("Anggota wajib dipilih.");
  if (!peran.trim()) throw new Error("Peran wajib diisi.");

  const { error } = await supabase
    .from("penugasan_anggota")
    .update({
      id_proyek: new_id_proyek,
      id_anggota: new_id_anggota,
      peran: peran.trim(),
    })
    .eq("id_anggota", id_anggota)
    .eq("id_proyek", id_proyek);

  if (error) throw new Error("Gagal memperbarui: " + error.message);

  revalidatePath("/penugasan");
  revalidatePath(`/proyek/${id_proyek}`);
  revalidatePath(`/proyek/${new_id_proyek}`);
  redirect("/penugasan");
}

export async function deletePenugasan(id_penugasan: string, id_proyek: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("penugasan_anggota").delete().eq("id_penugasan", id_penugasan);

  if (error) throw new Error("Gagal menghapus: " + error.message);

  revalidatePath("/penugasan");
  revalidatePath(`/proyek/${id_proyek}`);
  return { success: true };
}

export async function getProyekList() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("tanggal_mulai", { ascending: false });
  if (error) return [];
  return data || [];
}

export async function getAnggotaList() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("anggota").select("id_anggota, nama").order("nama");
  if (error) return [];
  return data || [];
}