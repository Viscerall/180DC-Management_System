import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Plus, Search, Filter, X } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface Project {
  id_proyek: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai: string | null;
  status_proyek: string;
  id_klien: string;
  klien?: { nama_organisasi: string; jenis_organisasi: string } | null;
  deliverable?: { id_deliverable: number; status_tugas: string }[];
  penugasan_anggota?: { id_anggota: string }[];
}

async function getProjects(search: string, status: string): Promise<Project[]> {
  const supabase = await createClient();

  let query = supabase
    .from("proyek")
    .select(`*, klien ( nama_organisasi, jenis_organisasi ), deliverable ( id_deliverable, status_tugas ), penugasan_anggota ( id_anggota )`)
    .order("tanggal_mulai", { ascending: false });

  if (search) {
    query = query.or(`nama_proyek.ilike.%${search}%,klien.nama_organisasi.ilike.%${search}%`);
  }
  if (status) {
    query = query.eq("status_proyek", status);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Get projects error:", error);
    return [];
  }
  return data as Project[];
}

async function getStatusCounts(): Promise<Record<string, number>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("status_proyek");
  if (error) return {};
  const counts: Record<string, number> = { Proposed: 0, Active: 0, "Under Review": 0, Completed: 0 };
  data?.forEach((p) => {
    const key = p.status_proyek.trim();
    if (key in counts) counts[key]++;
  });
  return counts;
}

const STATUS_URUTAN = ["Proposed", "Active", "Under Review", "Completed"] as const;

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
  return format(new Date(dateStr), "d MMMM yyyy", { locale: id });
}

interface ProyekPageProps {
  searchParams: Promise<{ q?: string; status?: string }>;
}

export default async function ProyekPage({ searchParams }: ProyekPageProps) {
  const { q = "", status = "" } = await searchParams;
  const [projects, statusCounts] = await Promise.all([getProjects(q, status), getStatusCounts()]);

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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUS_URUTAN.map((s) => (
          <Link key={s} href={`/proyek?status=${s}`} className="block p-4 bg-surface rounded-lg border border-border text-center hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{s}</div>
            <div className="text-2xl font-bold text-foreground mt-1">{statusCounts[s] ?? 0}</div>
          </Link>
        ))}
      </div>

      <form className="flex flex-col sm:flex-row gap-3" method="get">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari proyek atau klien..."
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <select
          name="status"
          defaultValue={status}
          className="px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent shrink-0"
        >
          <option value="">Semua status</option>
          {STATUS_URUTAN.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {(q || status) && (
          <a href="/proyek" className="inline-flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors shrink-0">
            <X size={16} /> Reset
          </a>
        )}
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors shrink-0">
          <Filter size={16} /> Filter
        </button>
      </form>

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
                  <p className="text-lg font-medium">Tidak ada proyek</p>
                  <p className="text-sm mt-1">Ubah filter atau buat proyek baru</p>
                </td>
              </tr>
            ) : (
              projects.map((p) => {
                const total = p.deliverable?.length ?? 0;
                const selesai = p.deliverable?.filter((d) => d.status_tugas.trim() === "Completed").length ?? 0;
                return (
                  <tr key={p.id_proyek} className="hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-4">
                      <Link href={`/proyek/${encodeURIComponent(p.id_proyek.trim())}`} className="font-medium text-foreground hover:text-primary-600 transition-colors">{p.nama_proyek}</Link>
                      <p className="text-xs text-muted-foreground mt-0.5">ID: {p.id_proyek.trim()}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-foreground hidden md:table-cell">
                      <div>{p.klien?.nama_organisasi ?? "—"}</div>
                      <div className="text-xs text-muted-foreground">{p.klien?.jenis_organisasi}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-foreground hidden lg:table-cell">{formatDate(p.tanggal_mulai)} – {formatDate(p.tanggal_selesai)}</td>
                    <td className="px-4 py-4"><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(p.status_proyek)}`}>{p.status_proyek.trim()}</span></td>
                    <td className="px-4 py-4 text-sm text-muted-foreground hidden xl:table-cell">{p.penugasan_anggota?.length ?? 0} orang / {total} tugas</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
