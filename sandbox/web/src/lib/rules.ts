import type { Database } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

type Supabase = SupabaseClient<Database, "public", any>;

type StatusProyek = Database["public"]["Enums"]["status_proyek"];
type StatusTugas = Database["public"]["Enums"]["status_tugas"];
type Peran = Database["public"]["Enums"]["peran"];

export const STATUS_PROYEK_URUTAN: StatusProyek[] = [
  "Proposed",
  "Active",
  "Under Review",
  "Completed",
];

export const STATUS_TUGAS_URUTAN: StatusTugas[] = [
  "To Do",
  "In Progress",
  "Completed",
];

export const PERAN_URUTAN: Peran[] = ["Project Leader", "Consultant"];

export const BATA_PROYEK_AKTIF = 2;

function trimChar10(value: string): string {
  return value.trim();
}

export function proyekActive(status: string): boolean {
  return trimChar10(status) === "Active";
}

export interface ValidasiPenugasanResult {
  ok: boolean;
  error?: string;
}

export async function validasiPenugasan(
  supabase: Supabase,
  id_anggota: string,
  id_proyek: string,
  peran?: string
): Promise<ValidasiPenugasanResult> {
  const cleanAnggota = trimChar10(id_anggota);
  const cleanProyek = trimChar10(id_proyek);

  const { data: proyek, error: proyekError } = await supabase
    .from("proyek")
    .select("status_proyek")
    .eq("id_proyek", cleanProyek)
    .single();

  if (proyekError || !proyek) {
    return { ok: false, error: "Proyek tidak ditemukan." };
  }

  if (trimChar10(proyek.status_proyek) !== "Active") {
    return {
      ok: false,
      error: "Penugasan hanya dapat dilakukan pada proyek berstatus Active.",
    };
  }

  const { data: existing, error: existingError } = await supabase
    .from("penugasan_anggota")
    .select("id_anggota")
    .eq("id_anggota", cleanAnggota)
    .eq("id_proyek", cleanProyek)
    .single();

  if (existing && !existingError) {
    return {
      ok: false,
      error: "Anggota ini sudah ditugaskan pada proyek tersebut.",
    };
  }

  const { count, error: countError } = await supabase
    .from("penugasan_anggota")
    .select("id_anggota", { count: "exact", head: true })
    .eq("id_anggota", cleanAnggota)
    .in("id_proyek", (
      await supabase
        .from("proyek")
        .select("id_proyek")
        .eq("status_proyek", "Active")
    ).data?.map((p: { id_proyek: string }) => p.id_proyek) ?? []);

  if (countError) {
    return { ok: false, error: "Gagal memeriksa jumlah proyek aktif." };
  }

  if ((count ?? 0) >= BATA_PROYEK_AKTIF) {
    return {
      ok: false,
      error: `Anggota ini sudah mengikuti ${count} proyek Active (maksimal ${BATA_PROYEK_AKTIF}).`,
    };
  }

  if (peran && !PERAN_URUTAN.includes(peran as Peran)) {
    return { ok: false, error: "Peran harus Project Leader atau Consultant." };
  }

  return { ok: true };
}

export function validasiPerubahanStatusProyek(
  statusLama: string,
  statusBaru: string
): string | null {
  const cleanLama = trimChar10(statusLama);
  const cleanBaru = trimChar10(statusBaru);

  const idxLama = STATUS_PROYEK_URUTAN.indexOf(cleanLama as StatusProyek);
  const idxBaru = STATUS_PROYEK_URUTAN.indexOf(cleanBaru as StatusProyek);

  if (idxLama === -1) return "Status lama tidak dikenal.";
  if (idxBaru === -1) return "Status baru tidak dikenal.";
  if (idxBaru <= idxLama) {
    return `Perubahan status hanya boleh maju: ${STATUS_PROYEK_URUTAN.join(" > ")}`;
  }
  return null;
}

export async function validasiEvaluasi(
  supabase: Supabase,
  id_anggota: string,
  id_proyek: string,
  skor: number
): Promise<ValidasiPenugasanResult> {
  if (skor < 0 || skor > 100) {
    return { ok: false, error: "Skor kinerja harus 0-100." };
  }

  const { data: penugasan, error } = await supabase
    .from("penugasan_anggota")
    .select("id_anggota")
    .eq("id_anggota", trimChar10(id_anggota))
    .eq("id_proyek", trimChar10(id_proyek))
    .single();

  if (error || !penugasan) {
    return {
      ok: false,
      error:
        "Evaluasi hanya dapat diberikan kepada anggota yang tercantum dalam penugasan proyek tersebut.",
    };
  }

  return { ok: true };
}

export function validasiDeliverableProyek(statusProyek: string): string | null {
  if (trimChar10(statusProyek) !== "Active") {
    return "Deliverable hanya dapat dibuat untuk proyek berstatus Active.";
  }
  return null;
}

export async function validasiAnggota(
  supabase: Supabase,
  email: string,
  id_abaikan?: string
): Promise<ValidasiPenugasanResult> {
  const cleanEmail = email.toLowerCase().trim();

  let query = supabase
    .from("anggota")
    .select("id_anggota")
    .ilike("email", cleanEmail)
    .limit(1);

  if (id_abaikan) {
    query = query.neq("id_anggota", trimChar10(id_abaikan));
  }

  const { data, error } = await query.single();

  if (error && error.code !== "PGRST116") {
    return { ok: false, error: "Gagal memeriksa email." };
  }

  if (data) {
    return { ok: false, error: "Email sudah terdaftar pada anggota lain." };
  }

  return { ok: true };
}

export function validasiPeran(peran: string): boolean {
  return PERAN_URUTAN.includes(trimChar10(peran) as Peran);
}

export async function hitungProyekAktif(
  supabase: Supabase,
  id_anggota: string
): Promise<number> {
  const cleanAnggota = trimChar10(id_anggota);

  const { count, error } = await supabase
    .from("penugasan_anggota")
    .select("id_anggota", { count: "exact", head: true })
    .eq("id_anggota", cleanAnggota)
    .in("id_proyek", (
      await supabase
        .from("proyek")
        .select("id_proyek")
        .eq("status_proyek", "Active")
    ).data?.map((p: { id_proyek: string }) => p.id_proyek) ?? []);

  if (error) return 0;
  return count ?? 0;
}

export function ambilSubkelas(
  anggotaTetap: Database["public"]["Tables"]["anggota_tetap"]["Row"] | null,
  probie: Database["public"]["Tables"]["probies"]["Row"] | null
): { tetap: typeof anggotaTetap; probie: typeof probie } {
  return { tetap: anggotaTetap, probie };
}