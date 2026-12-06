import { format } from "date-fns";
import { id } from "date-fns/locale";

export function formatDateIndo(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return format(new Date(dateStr), "d MMMM yyyy", { locale: id });
}

export function trimChar(value: string | null | undefined): string {
  return value?.trim() ?? "";
}

export type StatusProyek = "Proposed" | "Active" | "Under Review" | "Completed";
export type StatusTugas = "To Do" | "In Progress" | "Completed";
export type Peran = "Project Leader" | "Consultant";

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

export function getStatusProyekBadge(status: string): string {
  const key = trimChar(status);
  const badges: Record<StatusProyek, string> = {
    Active: "bg-primary-100 text-primary-700",
    Completed: "bg-blue-100 text-blue-700",
    "Under Review": "bg-yellow-100 text-yellow-800",
    Proposed: "bg-gray-100 text-gray-700",
  };
  return badges[key as StatusProyek] ?? "bg-gray-100 text-gray-700";
}

export function getStatusTugasBadge(status: string): string {
  const key = trimChar(status);
  const badges: Record<StatusTugas, string> = {
    "To Do": "bg-gray-100 text-gray-700",
    "In Progress": "bg-primary-100 text-primary-700",
    Completed: "bg-green-100 text-green-700",
  };
  return badges[key as StatusTugas] ?? "bg-gray-100 text-gray-700";
}

export function getPeranBadge(peran: string): string {
  const key = trimChar(peran);
  return key === "Project Leader"
    ? "bg-blue-100 text-blue-700"
    : key === "Consultant"
    ? "bg-purple-100 text-purple-700"
    : "bg-gray-100 text-gray-700";
}

export function getJenisAnggotaBadge(
  anggotaTetap: { jabatan_functional: string; tingkat_keahlian: string } | null,
  probie: { batch_probation: string; status_lulus: string } | null
): { label: string; className: string } {
  if (anggotaTetap) return { label: "Tetap", className: "bg-blue-100 text-blue-700" };
  if (probie) return { label: "Probies", className: "bg-purple-100 text-purple-700" };
  return { label: "—", className: "bg-gray-100 text-gray-700" };
}