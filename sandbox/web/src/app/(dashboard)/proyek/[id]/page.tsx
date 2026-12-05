import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

interface Project {
  id_proyek: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai: string | null;
  status_proyek: string;
  id_klien: string;
  klien?: { nama_organisasi: string; kontak_person: string | null } | null;
  deliverable?: { id_deliverable: number; nama_tugas: string; tenggat_waktu: string | null; status_tugas: string }[];
  penugasan_anggota?: { id_anggota: string; peran: string; anggota?: { nama: string } | null }[];
}

async function getProject(idProyek: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proyek")
    .select("*, klien ( nama_organisasi, kontak_person ), deliverable ( id_deliverable, nama_tugas, tenggat_waktu, status_tugas ), penugasan_anggota ( id_anggota, peran, anggota ( nama ) )")
    .eq("id_proyek", idProyek)
    .single();
  if (error || !data) return null;
  return data as Project;
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    Completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    "Under Review": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    Proposed: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    "To Do": "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    "In Progress": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-800";
}

export default async function ProyekDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(decodeURIComponent(id));
  if (!project) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.nama_proyek}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">ID: {project.id_proyek.trim()}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(project.status_proyek)}`}>{project.status_proyek.trim()}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Informasi</h2>
          <p className="text-sm text-gray-500">Klien</p>
          <p className="text-gray-900 dark:text-white font-medium">{project.klien?.nama_organisasi ?? "—"}</p>
          {project.klien?.kontak_person && <p className="text-sm text-gray-500 mt-1">Kontak: {project.klien.kontak_person}</p>}
          <p className="text-sm text-gray-500 mt-4">Periode</p>
          <p className="text-gray-900 dark:text-white">{formatDate(project.tanggal_mulai)} – {formatDate(project.tanggal_selesai)}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Tim Proyek ({project.penugasan_anggota?.length ?? 0})</h2>
          {project.penugasan_anggota && project.penugasan_anggota.length > 0 ? (
            <ul className="space-y-3">
              {project.penugasan_anggota.map((p) => (
                <li key={p.id_anggota} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <p className="text-gray-900 dark:text-white font-medium">{p.anggota?.nama ?? "—"}</p>
                    <p className="text-xs text-gray-500">{p.peran}</p>
                  </div>
                  <span className="text-xs text-gray-400">{p.id_anggota.trim()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">Belum ada anggota ditugaskan.</p>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Deliverables ({project.deliverable?.length ?? 0})</h2>
        </div>
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tugas</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deadline</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {project.deliverable && project.deliverable.length > 0 ? (
              project.deliverable.map((d) => (
                <tr key={d.id_deliverable}>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{d.nama_tugas}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{formatDate(d.tenggat_waktu)}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(d.status_tugas)}`}>{d.status_tugas.trim()}</span></td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-500">Belum ada deliverable.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
