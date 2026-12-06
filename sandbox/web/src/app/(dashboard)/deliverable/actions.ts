"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { validasiDeliverableProyek } from "@/lib/rules";

export interface ActionState {
  ok: boolean;
  error?: string;
}

export async function createDeliverable(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_proyek = formData.get("id_proyek") as string;
  const nama_tugas = formData.get("nama_tugas") as string;
  const tenggat_waktu = formData.get("tenggat_waktu") as string;
  const status_tugas = formData.get("status_tugas") as string;
  const id_penugasan = formData.get("id_penugasan") as string;

  if (!id_proyek) return { ok: false as const, error: "Proyek wajib dipilih." };
  if (!nama_tugas.trim()) return { ok: false as const, error: "Nama tugas wajib diisi." };
  if (!tenggat_waktu) return { ok: false as const, error: "Tenggat waktu wajib diisi." };
  if (!["To Do", "In Progress", "Under Review", "Completed"].includes(status_tugas)) return { ok: false as const, error: "Status tidak valid." };

  const { data: proyek } = await supabase.from("proyek").select("status_proyek").eq("id_proyek", id_proyek).single();
  if (!proyek) return { ok: false as const, error: "Proyek tidak ditemukan." };

  const validationError = validasiDeliverableProyek(proyek.status_proyek);
  if (validationError) return { ok: false as const, error: validationError };

  const { error } = await supabase.from("deliverable").insert({
    id_proyek,
    nama_tugas: nama_tugas.trim(),
    tenggat_waktu,
    status_tugas,
    id_penugasan: id_penugasan || null,
  });

  if (error) return { ok: false as const, error: "Gagal menyimpan: " + error.message };

  revalidatePath("/deliverable");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
}

export async function updateDeliverable(id_deliverable: string, prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_proyek = formData.get("id_proyek") as string;
  const nama_tugas = formData.get("nama_tugas") as string;
  const tenggat_waktu = formData.get("tenggat_waktu") as string;
  const status_tugas = formData.get("status_tugas") as string;
  const id_penugasan = formData.get("id_penugasan") as string;

  if (!id_proyek) return { ok: false as const, error: "Proyek wajib dipilih." };
  if (!nama_tugas.trim()) return { ok: false as const, error: "Nama tugas wajib diisi." };
  if (!tenggat_waktu) return { ok: false as const, error: "Tenggat waktu wajib diisi." };
  if (!["To Do", "In Progress", "Under Review", "Completed"].includes(status_tugas)) return { ok: false as const, error: "Status tidak valid." };

  const { data: proyek } = await supabase.from("proyek").select("status_proyek").eq("id_proyek", id_proyek).single();
  if (!proyek) return { ok: false as const, error: "Proyek tidak ditemukan." };

  const validationError = validasiDeliverableProyek(proyek.status_proyek);
  if (validationError) return { ok: false as const, error: validationError };

  const { error } = await supabase
    .from("deliverable")
    .update({
      id_proyek,
      nama_tugas: nama_tugas.trim(),
      tenggat_waktu,
      status_tugas,
      id_penugasan: id_penugasan || null,
    })
    .eq("id_deliverable", id_deliverable);

  if (error) return { ok: false as const, error: "Gagal memperbarui: " + error.message };

  revalidatePath("/deliverable");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
}

export async function deleteDeliverable(id_deliverable: string, id_proyek: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("deliverable").delete().eq("id_deliverable", id_deliverable);

  if (error) return { ok: false as const, error: "Gagal menghapus: " + error.message };

  revalidatePath("/deliverable");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
}

export async function updateDeliverableStatus(id_deliverable: string, status_tugas: string) {
  const supabase = await createClient();

  const statusOrder = ["To Do", "In Progress", "Under Review", "Completed"];
  const currentIdx = statusOrder.indexOf(status_tugas);
  if (currentIdx === -1) return { ok: false as const, error: "Status tidak valid." };

  const { data: current } = await supabase.from("deliverable").select("status_tugas, id_proyek").eq("id_deliverable", id_deliverable).single();
  if (!current) return { ok: false as const, error: "Deliverable tidak ditemukan." };

  const currentIdxDb = statusOrder.indexOf(current.status_tugas.trim());
  if (currentIdxDb >= currentIdx) return { ok: false as const, error: "Status hanya dapat maju." };

  const { error } = await supabase.from("deliverable").update({ status_tugas }).eq("id_deliverable", id_deliverable);

  if (error) return { ok: false as const, error: "Gagal mengubah status: " + error.message };

  revalidatePath("/deliverable");
  revalidatePath(`/proyek/${current.id_proyek}`);
  return { ok: true as const };
}

export async function getProyekList() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("tanggal_mulai", { ascending: false });
  if (error) return [];
  return data || [];
}

export async function getPenugasanList(id_proyek: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("penugasan_anggota").select("id_penugasan, id_anggota, peran, anggota ( nama )").eq("id_proyek", id_proyek);
  if (error) return [];
  return data || [];
}