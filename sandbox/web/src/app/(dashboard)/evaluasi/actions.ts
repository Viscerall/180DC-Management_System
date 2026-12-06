"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createEvaluasi(formData: FormData) {
  const supabase = await createClient();

  const id_penugasan = formData.get("id_penugasan") as string;
  const skor = formData.get("skor") as string;
  const catatan = formData.get("catatan") as string;

  if (!id_penugasan) throw new Error("Penugasan wajib dipilih.");
  if (!skor) throw new Error("Skor wajib diisi.");
  const skorNum = parseInt(skor);
  if (isNaN(skorNum) || skorNum < 0 || skorNum > 100) throw new Error("Skor harus 0-100.");

  const { error } = await supabase.from("evaluasi").insert({
    id_penugasan,
    skor: skorNum,
    catatan: catatan?.trim() || null,
  });

  if (error) throw new Error("Gagal menyimpan: " + error.message);

  revalidatePath("/evaluasi");
  redirect("/evaluasi");
}

export async function updateEvaluasi(id_evaluasi: string, formData: FormData) {
  const supabase = await createClient();

  const id_penugasan = formData.get("id_penugasan") as string;
  const skor = formData.get("skor") as string;
  const catatan = formData.get("catatan") as string;

  if (!id_penugasan) throw new Error("Penugasan wajib dipilih.");
  if (!skor) throw new Error("Skor wajib diisi.");
  const skorNum = parseInt(skor);
  if (isNaN(skorNum) || skorNum < 0 || skorNum > 100) throw new Error("Skor harus 0-100.");

  const { error } = await supabase
    .from("evaluasi")
    .update({
      id_penugasan,
      skor: skorNum,
      catatan: catatan?.trim() || null,
    })
    .eq("id_evaluasi", id_evaluasi);

  if (error) throw new Error("Gagal memperbarui: " + error.message);

  revalidatePath("/evaluasi");
  redirect("/evaluasi");
}

export async function deleteEvaluasi(id_evaluasi: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("evaluasi").delete().eq("id_evaluasi", id_evaluasi);

  if (error) throw new Error("Gagal menghapus: " + error.message);

  revalidatePath("/evaluasi");
  return { success: true };
}

export async function getPenugasanList() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("penugasan_anggota")
    .select("id_penugasan, id_proyek, id_anggota, peran, proyek ( nama_proyek ), anggota ( nama )")
    .order("id_penugasan");
  if (error) return [];
  return data || [];
}