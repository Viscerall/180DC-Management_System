"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  validasiAnggota,
  validasiPenugasan,
  validasiPerubahanStatusProyek,
  validasiEvaluasi,
  validasiDeliverableProyek,
  hitungProyekAktif,
} from "@/lib/rules";

export interface ActionState {
  ok: boolean;
  error?: string;
}

export async function createAnggota(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const nama = formData.get("nama") as string;
  const email = formData.get("email") as string;
  const no_hp = formData.get("no_hp") as string;
  const tanggal_bergabung = formData.get("tanggal_bergabung") as string;
  const jenis = formData.get("jenis") as string;
  const jabatan_functional = formData.get("jabatan_functional") as string;
  const tingkat_keahlian = formData.get("tingkat_keahlian") as string;
  const batch_probation = formData.get("batch_probation") as string;

  if (!nama.trim()) return { ok: false as const, error: "Nama wajib diisi." };
  if (!email.trim()) return { ok: false as const, error: "Email wajib diisi." };
  if (!tanggal_bergabung) return { ok: false as const, error: "Tanggal bergabung wajib diisi." };
  if (!jenis) return { ok: false as const, error: "Jenis anggota wajib dipilih." };

  const emailValidation = await validasiAnggota(supabase, email);
  if (!emailValidation.ok) return { ok: false as const, error: emailValidation.error };

  if (jenis === "tetap") {
    if (!jabatan_functional.trim()) return { ok: false as const, error: "Jabatan fungsional wajib diisi untuk Anggota Tetap." };
    if (!tingkat_keahlian.trim()) return { ok: false as const, error: "Tingkat keahlian wajib diisi untuk Anggota Tetap." };
  } else if (jenis === "probies") {
    if (!batch_probation.trim()) return { ok: false as const, error: "Batch probation wajib diisi untuk Probies." };
  }

  const { error: anggotaError } = await supabase.from("anggota").insert({
    nama: nama.trim(),
    email: email.trim().toLowerCase(),
    no_hp: no_hp?.trim() || null,
    tanggal_bergabung,
    auth_user_id: null,
  });

  if (anggotaError) return { ok: false as const, error: "Gagal menyimpan: " + anggotaError.message };

  const { data: newAnggota } = await supabase
    .from("anggota")
    .select("id_anggota")
    .eq("email", email.trim().toLowerCase())
    .order("id_anggota", { ascending: false })
    .limit(1)
    .single();

  if (!newAnggota) return { ok: false as const, error: "Gagal mendapatkan ID anggota baru." };

  if (jenis === "tetap") {
    const { error } = await supabase.from("anggota_tetap").insert({
      id_anggota: newAnggota.id_anggota,
      jabatan_functional: jabatan_functional.trim(),
      tingkat_keahlian: tingkat_keahlian.trim(),
    });
    if (error) return { ok: false as const, error: "Gagal menyimpan data Anggota Tetap: " + error.message };
  } else if (jenis === "probies") {
    const { error } = await supabase.from("probies").insert({
      id_anggota: newAnggota.id_anggota,
      batch_probation: batch_probation.trim(),
      status_lulus: "N",
    });
    if (error) return { ok: false as const, error: "Gagal menyimpan data Probies: " + error.message };
  }

  revalidatePath("/anggota");
  return { ok: true as const };
}

export async function updateAnggota(id_anggota: string, prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();

  const nama = formData.get("nama") as string;
  const email = formData.get("email") as string;
  const no_hp = formData.get("no_hp") as string;
  const tanggal_bergabung = formData.get("tanggal_bergabung") as string;
  const jenis = formData.get("jenis") as string;
  const jabatan_functional = formData.get("jabatan_functional") as string;
  const tingkat_keahlian = formData.get("tingkat_keahlian") as string;
  const batch_probation = formData.get("batch_probation") as string;

  if (!nama.trim()) return { ok: false as const, error: "Nama wajib diisi." };
  if (!email.trim()) return { ok: false as const, error: "Email wajib diisi." };
  if (!tanggal_bergabung) return { ok: false as const, error: "Tanggal bergabung wajib diisi." };
  if (!jenis) return { ok: false as const, error: "Jenis anggota wajib dipilih." };

  const emailValidation = await validasiAnggota(supabase, email, id_anggota);
  if (!emailValidation.ok) return { ok: false as const, error: emailValidation.error };

  if (jenis === "tetap") {
    if (!jabatan_functional.trim()) return { ok: false as const, error: "Jabatan fungsional wajib diisi untuk Anggota Tetap." };
    if (!tingkat_keahlian.trim()) return { ok: false as const, error: "Tingkat keahlian wajib diisi untuk Anggota Tetap." };
  } else if (jenis === "probies") {
    if (!batch_probation.trim()) return { ok: false as const, error: "Batch probation wajib diisi untuk Probies." };
  }

  const { error: anggotaError } = await supabase
    .from("anggota")
    .update({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      no_hp: no_hp?.trim() || null,
      tanggal_bergabung,
    })
    .eq("id_anggota", id_anggota);

  if (anggotaError) return { ok: false as const, error: "Gagal memperbarui: " + anggotaError.message };

  const { data: existingTetap } = await supabase.from("anggota_tetap").select("id_anggota").eq("id_anggota", id_anggota).single();
  const { data: existingProbies } = await supabase.from("probies").select("id_anggota").eq("id_anggota", id_anggota).single();

  if (jenis === "tetap") {
    if (existingTetap) {
      const { error } = await supabase
        .from("anggota_tetap")
        .update({
          jabatan_functional: jabatan_functional.trim(),
          tingkat_keahlian: tingkat_keahlian.trim(),
        })
        .eq("id_anggota", id_anggota);
      if (error) return { ok: false as const, error: "Gagal memperbarui data Anggota Tetap: " + error.message };
    } else {
      const { error } = await supabase.from("anggota_tetap").insert({
        id_anggota,
        jabatan_functional: jabatan_functional.trim(),
        tingkat_keahlian: tingkat_keahlian.trim(),
      });
      if (error) return { ok: false as const, error: "Gagal menyimpan data Anggota Tetap: " + error.message };
    }
    if (existingProbies) {
      await supabase.from("probies").delete().eq("id_anggota", id_anggota);
    }
  } else if (jenis === "probies") {
    if (existingProbies) {
      const { error } = await supabase
        .from("probies")
        .update({
          batch_probation: batch_probation.trim(),
        })
        .eq("id_anggota", id_anggota);
      if (error) return { ok: false as const, error: "Gagal memperbarui data Probies: " + error.message };
    } else {
      const { error } = await supabase.from("probies").insert({
        id_anggota,
        batch_probation: batch_probation.trim(),
        status_lulus: "N",
      });
      if (error) return { ok: false as const, error: "Gagal menyimpan data Probies: " + error.message };
    }
    if (existingTetap) {
      await supabase.from("anggota_tetap").delete().eq("id_anggota", id_anggota);
    }
  } else {
    if (existingTetap) await supabase.from("anggota_tetap").delete().eq("id_anggota", id_anggota);
    if (existingProbies) await supabase.from("probies").delete().eq("id_anggota", id_anggota);
  }

  revalidatePath("/anggota");
  return { ok: true as const };
}

export async function deleteAnggota(id_anggota: string) {
  const supabase = await createClient();

  const { count: penugasanCount } = await supabase.from("penugasan_anggota").select("id_anggota", { count: "exact", head: true }).eq("id_anggota", id_anggota);
  if ((penugasanCount ?? 0) > 0) {
    return { ok: false as const, error: "Anggota ini masih memiliki penugasan proyek. Hapus penugasan terlebih dahulu." };
  }

  const { count: evaluasiCount } = await supabase.from("evaluasi_kinerja").select("id_anggota", { count: "exact", head: true }).eq("id_anggota", id_anggota);
  if ((evaluasiCount ?? 0) > 0) {
    return { ok: false as const, error: "Anggota ini masih memiliki evaluasi. Hapus evaluasi terlebih dahulu." };
  }

  const { data: tetap } = await supabase.from("anggota_tetap").select("id_anggota").eq("id_anggota", id_anggota).single();
  if (tetap) {
    return { ok: false as const, error: "Anggota ini masih memiliki data Anggota Tetap. Hapus data Tetap terlebih dahulu." };
  }

  const { data: probies } = await supabase.from("probies").select("id_anggota").eq("id_anggota", id_anggota).single();
  if (probies) {
    return { ok: false as const, error: "Anggota ini masih memiliki data Probies. Hapus data Probies terlebih dahulu." };
  }

  const { error } = await supabase.from("anggota").delete().eq("id_anggota", id_anggota);

  if (error) return { ok: false as const, error: "Gagal menghapus: " + error.message };

  revalidatePath("/anggota");
  return { ok: true as const };
}