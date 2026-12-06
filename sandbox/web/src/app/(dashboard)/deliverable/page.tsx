import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { AlertCircle } from "lucide-react";
import Link from "next/link";
import { Plus, Search, Filter, X } from "lucide-react";

interface Deliverable {
  id_proyek: string;
  id_deliverable: number;
  nama_tugas: string;
  tenggat_waktu: string | null;
  status_tugas: string;
  proyek?: { nama_proyek: string; status_proyek: string } | null;
}

async function getDeliverables(search: string, status: string): Promise<Deliverable[]> {
  const supabase = await createClient();

  let query = supabase
    .from("deliverable")
    .select("*, proyek ( nama_proyek, status_proyek )")
    .order("tenggat_waktu", { ascending: true });

  if (search) {
    query = query.or(`nama_tugas.ilike.%${search}%,proyek.nama_proyek.ilike.%${search}%`);
  }
  if (status) {
    query = query.eq("status_tugas", status);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Get deliverables error:", error);
    return [];
  }
  return data as Deliverable[];
}

async function getStatusCounts(): Promise<Record<string, number>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("deliverable").select("status_tugas");
  if (error) return {};
  const counts: Record<string, number> = { "To Do": 0, "In Progress": 0, "Under Review": 0, Completed: 0 };
  data?.forEach((d) => {
    const key = d.status_tugas.trim();
    if (key in counts) counts[key]++;
  });
  return counts;
}

const STATUS_URUTAN = ["To Do", "In Progress", "Under Review", "Completed"] as const;

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Completed: "bg-green-100 text-green-700",
    "In Progress": "bg-yellow-100 text-yellow-800",
    "To Do": "bg-gray-100 text-gray-700",
    "Under Review": "bg-blue-100 text-blue-700",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-700";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return format(new Date(dateStr), "d MMMM yyyy", { locale: id });
}

function isOverdue(dateStr: string | null, status: string): boolean {
  if (!dateStr || status.trim() === "Completed") return false;
  return new Date(dateStr) < new Date();
}

interface DeliverablePageProps {
  searchParams: Promise<{ q?: string; status?: string }>;
}

export default async function DeliverablePage({ searchParams }: DeliverablePageProps) {
  const { q = "", status = "" } = await searchParams;
  const [deliverables, statusCounts] = await Promise.all([getDeliverables(q, status), getStatusCounts()]);

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Deliverables</h1>
          <p className="text-sm text-muted-foreground mt-2">Daftar tugas dan hasil akhir proyek</p>
        </div>
        <Link href="/deliverable/create" className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shrink-0">
          <Plus size={18} />
          Tambah Deliverable
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUS_URUTAN.map((s) => (
          <Link key={s} href={`/deliverable?status=${s}`} className="block p-4 bg-surface rounded-lg border border-border text-center hover:border-primary-500 hover:bg-primary-50 transition-colors">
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
            placeholder="Cari tugas atau proyek..."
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
          <a href="/deliverable" className="inline-flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors shrink-0">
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
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Deliverable</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Deadline</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deliverables.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Tidak ada deliverable</p>
                  <p className="text-sm mt-1">Ubah filter atau buat deliverable baru</p>
                </td>
              </tr>
            ) : (
              deliverables.map((d) => {
                const overdue = isOverdue(d.tenggat_waktu, d.status_tugas);
                return (
                  <tr key={`${d.id_proyek}-${d.id_deliverable}`} className="hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-4">
                      <p className="font-medium text-foreground">{d.nama_tugas}</p>
                      <p className="text-xs text-muted-foreground">#{d.id_deliverable}</p>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <Link href={`/proyek/${encodeURIComponent(d.id_proyek.trim())}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">{d.proyek?.nama_proyek ?? d.id_proyek.trim()}</Link>
                    </td>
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
                    <td className="px-4 py-4 hidden lg:table-cell">
                      <Link href={`/deliverable/${d.id_deliverable}/edit`} className="text-sm font-medium text-primary-600 hover:text-primary-700">Edit</Link>
                    </td>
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
