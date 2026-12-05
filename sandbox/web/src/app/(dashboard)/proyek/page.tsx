import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

interface Project {
  id_proyek: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai: string | null;
  status_proyek: string;
  id_klien: string;
  klien?: { nama_organisasi: string } | null;
  deliverable?: { id_deliverable: number }[];
  penugasan_anggota?: { id_anggota: string }[];
}

async function getProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proyek")
    .select("*, klien ( nama_organisasi ), deliverable ( id_deliverable ), penugasan_anggota ( id_anggota )")
    .order("tanggal_mulai", { ascending: false });
  if (error) {
    console.error("Get projects error:", error);
    return [];
  }
  return data as Project[];
}

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    Completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    "Under Review": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    Proposed: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default async function ProyekPage() {
  const projects = await getProjects();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manajemen Proyek</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Kelola proyek konsultasi 180DC</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proyek</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Klien</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Periode</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tim / Tugas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {projects.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Belum ada proyek.</td></tr>
            ) : (
              projects.map((p) => (
                <tr key={p.id_proyek} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <Link href={`/proyek/${encodeURIComponent(p.id_proyek.trim())}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600">{p.nama_proyek}</Link>
                    <p className="text-xs text-gray-500 mt-0.5">ID: {p.id_proyek.trim()}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{p.klien?.nama_organisasi ?? "—"}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{formatDate(p.tanggal_mulai)} – {formatDate(p.tanggal_selesai)}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(p.status_proyek)}`}>{p.status_proyek.trim()}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{p.penugasan_anggota?.length ?? 0} orang / {p.deliverable?.length ?? 0} tugas</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
