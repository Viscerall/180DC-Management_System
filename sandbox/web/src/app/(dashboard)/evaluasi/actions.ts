"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { validasiEvaluasi } from "@/lib/rules";

export interface ActionState {
  ok: boolean;
  error?: string;
}

export async function createEvaluasi(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_penugasan = formData.get("id_penugasan") as string;
  const id_anggota = formData.get("id_anggota") as string;
  const id_proyek = formData.get("id_proyek") as string;
  const skor = formData.get("skor") as string;
  const catatan = formData.get("catatan") as string;

  if (!id_penugasan) return { ok: false as const, error: "Penugasan wajib dipilih." };
  if (!skor) return { ok: false as const, error: "Skor wajib diisi." };
  const skorNum = parseInt(skor);
  if (isNaN(skorNum) || skorNum < 0 || skorNum > 100) return { ok: false as const, error: "Skor harus 0-100." };

  const validation = await validasiEvaluasi(supabase, id_anggota, id_proyek, skorNum);
  if (!validation.ok) return { ok: false as const, error: validation.error };

  const { error } = await supabase.from("evaluasi_kinerja").insert({
    id_penugasan,
    id_anggota,
    id_proyek,
    skor: skorNum,
    catatan: catatan?.trim() || null,
  });

  if (error) return { ok: false as const, error: "Gagal menyimpan: " + error.message };

  revalidatePath("/evaluasi");
  return { ok: true as const };
}

export async function updateEvaluasi(id_evaluasi: string, prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const id_penugasan = formData.get("id_penugasan") as string;
  const id_anggota = formData.get("id_anggota") as string;
  const id_proyek = formData.get("id_proyek") as string;
  const skor = formData.get("skor") as string;
  const catatan = formData.get("catatan") as string;

  if (!id_penugasan) return { ok: false as const, error: "Penugasan wajib dipilih." };
  if (!skor) return { ok: false as const, error: "Skor wajib diisi." };
  const skorNum = parseInt(skor);
  if (isNaN(skorNum) || skorNum < 0 || skorNum > 100) return { ok: false as const, error: "Skor harus 0-100." };

  const validation = await validasiEvaluasi(supabase, id_anggota, id_proyek, skorNum);
  if (!validation.ok) return { ok: false as const, error: validation.error };

  const { error } = await supabase
    .from("evaluasi_kinerja")
    .update({
      id_penugasan,
      id_anggota,
      id_proyek,
      skor: skorNum,
      catatan: catatan?.trim() || null,
    })
    .eq("id_evaluasi", id_evaluasi);

  if (error) return { ok: false as const, error: "Gagal memperbarui: " + error.message };

  revalidatePath("/evaluasi");
  return { ok: true as const };
}

export async function deleteEvaluasi(id_evaluasi: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("evaluasi_kinerja").delete().eq("id_evaluasi", id_evaluasi);

  if (error) return { ok: false as const, error: "Gagal menghapus: " + error.message };

  revalidatePath("/evaluasi");
  return { ok: true as const };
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