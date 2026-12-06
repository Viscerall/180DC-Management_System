"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { validasiPerubahanStatusProyek, validasiDeliverableProyek } from "@/lib/rules";

export interface CreateProjectInput {
  id_klien: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai?: string | null;
  status_proyek: string;
}

export interface UpdateProjectInput {
  id_klien: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai?: string | null;
  status_proyek: string;
}

export interface ActionState {
  ok: boolean;
  error?: string;
}

export async function createProject(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_klien = formData.get("id_klien") as string;
  const nama_proyek = formData.get("nama_proyek") as string;
  const tanggal_mulai = formData.get("tanggal_mulai") as string;
  const tanggal_selesai = formData.get("tanggal_selesai") as string;
  const status_proyek = formData.get("status_proyek") as string;

  if (!id_klien) return { ok: false as const, error: "Klien wajib dipilih." };
  if (!nama_proyek.trim()) return { ok: false as const, error: "Nama proyek wajib diisi." };
  if (!tanggal_mulai) return { ok: false as const, error: "Tanggal mulai wajib diisi." };
  if (tanggal_selesai && tanggal_selesai < tanggal_mulai) return { ok: false as const, error: "Tanggal selesai tidak boleh sebelum tanggal mulai." };
  if (!["Proposed", "Active", "Under Review", "Completed"].includes(status_proyek)) return { ok: false as const, error: "Status tidak valid." };

  const { error } = await supabase.from("proyek").insert({
    id_klien,
    nama_proyek: nama_proyek.trim(),
    tanggal_mulai,
    tanggal_selesai: tanggal_selesai || null,
    status_proyek,
  });

  if (error) return { ok: false as const, error: "Gagal menyimpan: " + error.message };

  revalidatePath("/proyek");
  return { ok: true as const };
}

export async function updateProject(id_proyek: string, prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_klien = formData.get("id_klien") as string;
  const nama_proyek = formData.get("nama_proyek") as string;
  const tanggal_mulai = formData.get("tanggal_mulai") as string;
  const tanggal_selesai = formData.get("tanggal_selesai") as string;
  const status_proyek = formData.get("status_proyek") as string;

  if (!id_klien) return { ok: false as const, error: "Klien wajib dipilih." };
  if (!nama_proyek.trim()) return { ok: false as const, error: "Nama proyek wajib diisi." };
  if (!tanggal_mulai) return { ok: false as const, error: "Tanggal mulai wajib diisi." };
  if (tanggal_selesai && tanggal_selesai < tanggal_mulai) return { ok: false as const, error: "Tanggal selesai tidak boleh sebelum tanggal mulai." };
  if (!["Proposed", "Active", "Under Review", "Completed"].includes(status_proyek)) return { ok: false as const, error: "Status tidak valid." };

  const { data: current } = await supabase.from("proyek").select("status_proyek").eq("id_proyek", id_proyek).single();
  if (!current) return { ok: false as const, error: "Proyek tidak ditemukan." };

  const statusError = validasiPerubahanStatusProyek(current.status_proyek, status_proyek);
  if (statusError) return { ok: false as const, error: statusError };

  const { error } = await supabase
    .from("proyek")
    .update({
      id_klien,
      nama_proyek: nama_proyek.trim(),
      tanggal_mulai,
      tanggal_selesai: tanggal_selesai || null,
      status_proyek,
    })
    .eq("id_proyek", id_proyek);

  if (error) return { ok: false as const, error: "Gagal memperbarui: " + error.message };

  revalidatePath("/proyek");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
}

export async function deleteProject(id_proyek: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("proyek").delete().eq("id_proyek", id_proyek);

  if (error) return { ok: false as const, error: "Gagal menghapus: " + error.message };

  revalidatePath("/proyek");
  return { ok: true as const };
}

export async function updateProjectStatus(id_proyek: string, status_proyek: string) {
  const supabase = await createClient();

  const statusOrder = ["Proposed", "Active", "Under Review", "Completed"];
  const currentIdx = statusOrder.indexOf(status_proyek);
  if (currentIdx === -1) return { ok: false as const, error: "Status tidak valid." };

  const { data: current } = await supabase.from("proyek").select("status_proyek").eq("id_proyek", id_proyek).single();
  if (!current) return { ok: false as const, error: "Proyek tidak ditemukan." };

  const currentIdxDb = statusOrder.indexOf(current.status_proyek);
  if (currentIdxDb >= currentIdx) return { ok: false as const, error: "Status hanya dapat maju." };

  const statusError = validasiPerubahanStatusProyek(current.status_proyek, status_proyek);
  if (statusError) return { ok: false as const, error: statusError };

  const { error } = await supabase.from("proyek").update({ status_proyek }).eq("id_proyek", id_proyek);

  if (error) return { ok: false as const, error: "Gagal mengubah status: " + error.message };

  revalidatePath("/proyek");
  revalidatePath(`/proyek/${id_proyek}`);
  return { ok: true as const };
}

export async function getKlienList() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("klien").select("id_klien, nama_organisasi").order("id_klien");
  if (error) return [];
  return data || [];
}