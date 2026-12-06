import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Search, Filter, X } from "lucide-react";

interface Assignment {
  id_anggota: string;
  id_proyek: string;
  peran: string;
  anggota?: { nama: string; email: string } | null;
  proyek?: { nama_proyek: string; status_proyek: string } | null;
}

async function getAssignments(search: string, status: string): Promise<Assignment[]> {
  const supabase = await createClient();

  let query = supabase
    .from("penugasan_anggota")
    .select("*, anggota ( nama, email ), proyek ( nama_proyek, status_proyek )")
    .order("id_proyek", { ascending: true });

  if (search) {
    query = query.or(`anggota.nama.ilike.%${search}%,anggota.email.ilike.%${search}%,proyek.nama_proyek.ilike.%${search}%`);
  }
  if (status) {
    query = query.eq("proyek.status_proyek", status);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Get assignments error:", error);
    return [];
  }
  return data as Assignment[];
}

async function getProyekStatusCounts(): Promise<Record<string, number>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("penugasan_anggota").select("proyek!inner ( status_proyek )");
  if (error) return {};
  const counts: Record<string, number> = { Proposed: 0, Active: 0, "Under Review": 0, Completed: 0 };
  data?.forEach((a) => {
    const key = (a as any).proyek?.status_proyek?.trim() ?? "";
    if (key in counts) counts[key]++;
  });
  return counts;
}

const STATUS_URUTAN = ["Proposed", "Active", "Under Review", "Completed"] as const;

function getStatusBadge(status: string | undefined): string {
  const key = (status ?? "").trim();
  const statuses: Record<string, string> = {
    Active: "bg-primary-100 text-primary-700",
    Completed: "bg-green-100 text-green-700",
    "Under Review": "bg-yellow-100 text-yellow-800",
    Proposed: "bg-gray-100 text-gray-700",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-700";
}

interface PenugasanPageProps {
  searchParams: Promise<{ q?: string; status?: string }>;
}

export default async function PenugasanPage({ searchParams }: PenugasanPageProps) {
  const { q = "", status = "" } = await searchParams;
  const [assignments, statusCounts] = await Promise.all([getAssignments(q, status), getProyekStatusCounts()]);

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Penugasan Anggota</h1>
          <p className="text-sm text-muted-foreground mt-2">Manajemen penugasan anggota ke proyek</p>
        </div>
        <Link href="/penugasan/create" className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shrink-0">
          <Plus size={18} />
          Tambah Penugasan
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STATUS_URUTAN.map((s) => (
          <Link key={s} href={`/penugasan?status=${s}`} className="block p-4 bg-surface rounded-lg border border-border text-center hover:border-primary-500 hover:bg-primary-50 transition-colors">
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
            placeholder="Cari anggota, email, atau proyek..."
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
          <a href="/penugasan" className="inline-flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors shrink-0">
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
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Anggota</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Peran</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Status Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {assignments.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Tidak ada penugasan</p>
                  <p className="text-sm mt-1">Ubah filter atau buat penugasan baru</p>
                </td>
              </tr>
            ) : (
              assignments.map((a) => (
                <tr key={`${a.id_anggota}-${a.id_proyek}`} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-4">
                    <p className="font-medium text-foreground">{a.anggota?.nama ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{a.anggota?.email ?? a.id_anggota.trim()}</p>
                  </td>
                  <td className="px-4 py-4 hidden md:table-cell">
                    <Link href={`/proyek/${encodeURIComponent(a.id_proyek.trim())}`} className="text-sm font-medium text-primary-600 hover:text-primary-700">{a.proyek?.nama_proyek ?? a.id_proyek.trim()}</Link>
                  </td>
                  <td className="px-4 py-4"><span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">{a.peran}</span></td>
                  <td className="px-4 py-4 hidden lg:table-cell"><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(a.proyek?.status_proyek)}`}>{a.proyek?.status_proyek?.trim() ?? "—"}</span></td>
                  <td className="px-4 py-4 hidden lg:table-cell">
                    <Link href={`/penugasan/${encodeURIComponent(a.id_anggota.trim())}/${encodeURIComponent(a.id_proyek.trim())}/edit`} className="text-sm font-medium text-primary-600 hover:text-primary-700">Edit</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
