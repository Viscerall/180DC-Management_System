"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createAnggota(formData: FormData) {
  const supabase = await createClient();

  const nama = formData.get("nama") as string;
  const email = formData.get("email") as string;
  const keahlian = formData.get("keahlian") as string;
  const peran = formData.get("peran") as string;

  if (!nama.trim()) throw new Error("Nama wajib diisi.");
  if (!email.trim()) throw new Error("Email wajib diisi.");

  const { data: existing } = await supabase.from("anggota").select("id_anggota").eq("email", email.trim()).limit(1);
  if (existing && existing.length > 0) throw new Error("Email sudah terdaftar.");

  const { data: maxId } = await supabase.from("anggota").select("id_anggota").order("id_anggota", { ascending: false }).limit(1);
  const lastNum = maxId && maxId.length > 0 ? parseInt(maxId[0].id_anggota.replace("ANG", "")) : 0;
  const newId = `ANG${String(lastNum + 1).padStart(3, "0")}`;

  const { error } = await supabase.from("anggota").insert({
    id_anggota: newId,
    nama: nama.trim(),
    email: email.trim(),
    keahlian: keahlian?.trim() || null,
    peran: peran?.trim() || "Member",
  });

  if (error) throw new Error("Gagal menyimpan: " + error.message);

  revalidatePath("/anggota");
  redirect("/anggota");
}

export async function updateAnggota(id_anggota: string, formData: FormData) {
  const supabase = await createClient();

  const nama = formData.get("nama") as string;
  const email = formData.get("email") as string;
  const keahlian = formData.get("keahlian") as string;
  const peran = formData.get("peran") as string;

  if (!nama.trim()) throw new Error("Nama wajib diisi.");
  if (!email.trim()) throw new Error("Email wajib diisi.");

  const { data: other } = await supabase.from("anggota").select("id_anggota").eq("email", email.trim()).neq("id_anggota", id_anggota).limit(1);
  if (other && other.length > 0) throw new Error("Email sudah digunakan anggota lain.");

  const { error } = await supabase
    .from("anggota")
    .update({
      nama: nama.trim(),
      email: email.trim(),
      keahlian: keahlian?.trim() || null,
      peran: peran?.trim() || "Member",
    })
    .eq("id_anggota", id_anggota);

  if (error) throw new Error("Gagal memperbarui: " + error.message);

  revalidatePath("/anggota");
  redirect("/anggota");
}

export async function deleteAnggota(id_anggota: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("anggota").delete().eq("id_anggota", id_anggota);

  if (error) throw new Error("Gagal menghapus: " + error.message);

  revalidatePath("/anggota");
  return { success: true };
}