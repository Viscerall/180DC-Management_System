"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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

export async function createProject(formData: FormData) {
  const supabase = await createClient();

  const id_klien = formData.get("id_klien") as string;
  const nama_proyek = formData.get("nama_proyek") as string;
  const tanggal_mulai = formData.get("tanggal_mulai") as string;
  const tanggal_selesai = formData.get("tanggal_selesai") as string;
  const status_proyek = formData.get("status_proyek") as string;

  if (!id_klien) throw new Error("Klien wajib dipilih.");
  if (!nama_proyek.trim()) throw new Error("Nama proyek wajib diisi.");
  if (!tanggal_mulai) throw new Error("Tanggal mulai wajib diisi.");
  if (tanggal_selesai && tanggal_selesai < tanggal_mulai) throw new Error("Tanggal selesai tidak boleh sebelum tanggal mulai.");
  if (!["Proposed", "Active", "Under Review", "Completed"].includes(status_proyek)) throw new Error("Status tidak valid.");

  const { data: maxId } = await supabase.from("proyek").select("id_proyek").order("id_proyek", { ascending: false }).limit(1);
  const lastNum = maxId && maxId.length > 0 ? parseInt(maxId[0].id_proyek.replace("PRJ", "")) : 0;
  const newId = `PRJ${String(lastNum + 1).padStart(3, "0")}`;

  const { error } = await supabase.from("proyek").insert({
    id_proyek: newId,
    id_klien,
    nama_proyek: nama_proyek.trim(),
    tanggal_mulai,
    tanggal_selesai: tanggal_selesai || null,
    status_proyek,
  });

  if (error) throw new Error("Gagal menyimpan: " + error.message);

  revalidatePath("/proyek");
  redirect("/proyek");
}

export async function updateProject(id_proyek: string, formData: FormData) {
  const supabase = await createClient();

  const id_klien = formData.get("id_klien") as string;
  const nama_proyek = formData.get("nama_proyek") as string;
  const tanggal_mulai = formData.get("tanggal_mulai") as string;
  const tanggal_selesai = formData.get("tanggal_selesai") as string;
  const status_proyek = formData.get("status_proyek") as string;

  if (!id_klien) throw new Error("Klien wajib dipilih.");
  if (!nama_proyek.trim()) throw new Error("Nama proyek wajib diisi.");
  if (!tanggal_mulai) throw new Error("Tanggal mulai wajib diisi.");
  if (tanggal_selesai && tanggal_selesai < tanggal_mulai) throw new Error("Tanggal selesai tidak boleh sebelum tanggal mulai.");
  if (!["Proposed", "Active", "Under Review", "Completed"].includes(status_proyek)) throw new Error("Status tidak valid.");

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

  if (error) throw new Error("Gagal memperbarui: " + error.message);

  revalidatePath("/proyek");
  revalidatePath(`/proyek/${id_proyek}`);
  redirect(`/proyek/${id_proyek}`);
}

export async function deleteProject(id_proyek: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("proyek").delete().eq("id_proyek", id_proyek);

  if (error) return { error: "Gagal menghapus: " + error.message };

  revalidatePath("/proyek");
  return { success: true };
}

export async function updateProjectStatus(id_proyek: string, status_proyek: string) {
  const supabase = await createClient();

  const statusOrder = ["Proposed", "Active", "Under Review", "Completed"];
  const currentIdx = statusOrder.indexOf(status_proyek);
  if (currentIdx === -1) return { error: "Status tidak valid." };

  const { data: current } = await supabase.from("proyek").select("status_proyek").eq("id_proyek", id_proyek).single();
  if (!current) return { error: "Proyek tidak ditemukan." };

  const currentIdxDb = statusOrder.indexOf(current.status_proyek);
  if (currentIdxDb >= currentIdx) return { error: "Status hanya dapat maju." };

  const { error } = await supabase.from("proyek").update({ status_proyek }).eq("id_proyek", id_proyek);

  if (error) return { error: "Gagal mengubah status: " + error.message };

  revalidatePath("/proyek");
  revalidatePath(`/proyek/${id_proyek}`);
  redirect(`/proyek/${id_proyek}`);
}

export async function getKlienList() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("klien").select("id_klien, nama_organisasi").order("id_klien");
  if (error) return [];
  return data || [];
}