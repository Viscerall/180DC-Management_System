"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { validasiPenugasan } from "@/lib/rules";

export interface ActionState {
  ok: boolean;
  error?: string;
}

export async function createPenugasan(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_proyek = formData.get("id_proyek") as string;
  const id_anggota = formData.get("id_anggota") as string;
  const peran = formData.get("peran") as string;

  if (!id_proyek) return { ok: false as const, error: "Proyek wajib dipilih." };
  if (!id_anggota) return { ok: false as const, error: "Anggota wajib dipilih." };
  if (!peran.trim()) return { ok: false as const, error: "Peran wajib diisi." };

  const validation = await validasiPenugasan(supabase, id_anggota, id_proyek, peran);
  if (!validation.ok) return { ok: false as const, error: validation.error };

  const { error } = await supabase.from("penugasan_anggota").insert({
    id_proyek,
    id_anggota,
    peran: peran.trim(),
  });

  if (error) return { ok: false as const, error: "Gagal menyimpan: " + error.message };

  revalidatePath("/penugasan");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
}

export async function updatePenugasan(id_anggota: string, id_proyek: string, prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const new_id_proyek = formData.get("id_proyek") as string;
  const new_id_anggota = formData.get("id_anggota") as string;
  const peran = formData.get("peran") as string;

  if (!new_id_proyek) return { ok: false as const, error: "Proyek wajib dipilih." };
  if (!new_id_anggota) return { ok: false as const, error: "Anggota wajib dipilih." };
  if (!peran.trim()) return { ok: false as const, error: "Peran wajib diisi." };

  // If changing project or anggota, validate the new combination
  if (new_id_proyek !== id_proyek || new_id_anggota !== id_anggota) {
    const validation = await validasiPenugasan(supabase, new_id_anggota, new_id_proyek, peran);
    if (!validation.ok) return { ok: false as const, error: validation.error };
  }

  const { error } = await supabase
    .from("penugasan_anggota")
    .update({
      id_proyek: new_id_proyek,
      id_anggota: new_id_anggota,
      peran: peran.trim(),
    })
    .eq("id_anggota", id_anggota)
    .eq("id_proyek", id_proyek);

  if (error) return { ok: false as const, error: "Gagal memperbarui: " + error.message };

  revalidatePath("/penugasan");
  revalidatePath(`/proyek/${id_proyek}`);
  revalidatePath(`/proyek/${new_id_proyek}`);
  return { ok: true as const };
}

export async function deletePenugasan(id_anggota: string, id_proyek: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("penugasan_anggota").delete().eq("id_anggota", id_anggota).eq("id_proyek", id_proyek);

  if (error) return { ok: false as const, error: "Gagal menghapus: " + error.message };

  revalidatePath("/penugasan");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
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