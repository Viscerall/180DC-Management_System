import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { AlertCircle } from "lucide-react";
import Link from "next/link";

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
  return format(new Date(dateStr), "d MMMM yyyy", { locale: id });
}

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Active: "bg-primary-100 text-primary-700",
    Completed: "bg-green-100 text-green-700",
    "Under Review": "bg-yellow-100 text-yellow-800",
    Proposed: "bg-gray-100 text-gray-700",
    "To Do": "bg-gray-100 text-gray-700",
    "In Progress": "bg-blue-100 text-blue-700",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-700";
}

export default async function ProyekDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(decodeURIComponent(id));
  if (!project) notFound();

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>{project.nama_proyek}</h1>
          <p className="text-sm text-muted-foreground mt-2">ID: {project.id_proyek.trim()}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Link href={`/proyek/${encodeURIComponent(project.id_proyek.trim())}/edit`} className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Edit</Link>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(project.status_proyek)}`}>{project.status_proyek.trim()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-lg border border-border p-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Informasi</h2>
          <p className="text-sm text-muted-foreground">Klien</p>
          <p className="text-foreground font-medium">{project.klien?.nama_organisasi ?? "—"}</p>
          {project.klien?.kontak_person && <p className="text-sm text-muted-foreground mt-1">Kontak: {project.klien.kontak_person}</p>}
          <p className="text-sm text-muted-foreground mt-4">Periode</p>
          <p className="text-foreground">{formatDate(project.tanggal_mulai)} – {formatDate(project.tanggal_selesai)}</p>
        </div>

        <div className="bg-surface rounded-lg border border-border p-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Tim Proyek ({project.penugasan_anggota?.length ?? 0})</h2>
          {project.penugasan_anggota && project.penugasan_anggota.length > 0 ? (
            <ul className="space-y-3">
              {project.penugasan_anggota.map((p) => (
                <li key={p.id_anggota} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium text-foreground">{p.anggota?.nama ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{p.peran}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{p.id_anggota.trim()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">Belum ada anggota ditugaskan.</p>
          )}
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Deliverables ({project.deliverable?.length ?? 0})</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Tugas</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Deadline</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {project.deliverable && project.deliverable.length > 0 ? (
              project.deliverable.map((d) => {
                const overdue = d.tenggat_waktu && d.status_tugas.trim() !== "Completed" && new Date(d.tenggat_waktu) < new Date();
                return (
                  <tr key={d.id_deliverable} className="hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-4 font-medium text-foreground">{d.nama_tugas}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <span className={overdue ? "text-red-600 font-medium" : "text-foreground"}>{formatDate(d.tenggat_waktu)}</span>
                        {overdue && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                            <AlertCircle size={12} /> Terlambat
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(d.status_tugas)}`}>{d.status_tugas.trim()}</span></td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={3} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Belum ada deliverable</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
