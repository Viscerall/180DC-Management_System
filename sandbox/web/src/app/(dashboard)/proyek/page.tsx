import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Plus } from "lucide-react";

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
    Active: "bg-primary-100 text-primary-700",
    Completed: "bg-blue-100 text-blue-700",
    "Under Review": "bg-yellow-100 text-yellow-800",
    Proposed: "bg-gray-100 text-gray-700",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-700";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default async function ProyekPage() {
  const projects = await getProjects();

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Manajemen Proyek</h1>
          <p className="text-sm text-muted-foreground mt-2">Kelola proyek konsultasi 180DC</p>
        </div>
        <Link href="/proyek/create" className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shrink-0">
          <Plus size={18} />
          Tambah Proyek
        </Link>
      </div>

      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Klien</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Periode</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden xl:table-cell">Tim / Tugas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {projects.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Belum ada proyek</p>
                  <p className="text-sm mt-1">Mulai dengan membuat proyek baru</p>
                </td>
              </tr>
            ) : (
              projects.map((p) => (
                <tr key={p.id_proyek} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-4">
                    <Link href={`/proyek/${encodeURIComponent(p.id_proyek.trim())}`} className="font-medium text-foreground hover:text-primary-600 transition-colors">{p.nama_proyek}</Link>
                    <p className="text-xs text-muted-foreground mt-0.5">ID: {p.id_proyek.trim()}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-foreground hidden md:table-cell">{p.klien?.nama_organisasi ?? "—"}</td>
                  <td className="px-4 py-4 text-sm text-foreground hidden lg:table-cell">{formatDate(p.tanggal_mulai)} – {formatDate(p.tanggal_selesai)}</td>
                  <td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(p.status_proyek)}`}>{p.status_proyek.trim()}</span></td>
                  <td className="px-4 py-4 text-sm text-muted-foreground hidden xl:table-cell">{p.penugasan_anggota?.length ?? 0} orang / {p.deliverable?.length ?? 0} tugas</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
