import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Link from "next/link";
import { Plus, Search, Filter, X } from "lucide-react";

interface Evaluation {
  id_evaluasi: number;
  skor_kinerja: number;
  catatan_review: string | null;
  tanggal_evaluasi: string;
  id_anggota: string;
  id_proyek: string;
  anggota?: { nama: string; email: string } | null;
  proyek?: { nama_proyek: string } | null;
}

async function getEvaluations(search: string): Promise<Evaluation[]> {
  const supabase = await createClient();

  let query = supabase
    .from("evaluasi_kinerja")
    .select("*, anggota ( nama, email ), proyek ( nama_proyek )")
    .order("tanggal_evaluasi", { ascending: false });

  if (search) {
    query = query.or(`anggota.nama.ilike.%${search}%,anggota.email.ilike.%${search}%,proyek.nama_proyek.ilike.%${search}%`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Get evaluations error:", error);
    return [];
  }
  return data as Evaluation[];
}

function formatDate(dateStr: string): string {
  return format(new Date(dateStr), "d MMMM yyyy", { locale: id });
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  return "text-red-600";
}

interface EvaluasiPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function EvaluasiPage({ searchParams }: EvaluasiPageProps) {
  const { q = "" } = await searchParams;
  const evaluations = await getEvaluations(q);
  const avgScore = evaluations.length > 0 ? (evaluations.reduce((sum, e) => sum + e.skor_kinerja, 0) / evaluations.length).toFixed(1) : "—";

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Evaluasi Kinerja</h1>
          <p className="text-sm text-muted-foreground mt-2">Riwayat evaluasi performa anggota proyek</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center bg-primary-50 rounded-lg p-4 min-w-[120px] shrink-0">
            <p className="text-3xl font-bold text-primary-700">{avgScore}</p>
            <p className="text-sm text-muted-foreground">Rata-rata Skor</p>
          </div>
          <Link href="/evaluasi/create" className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shrink-0">
            <Plus size={18} />
            Tambah Evaluasi
          </Link>
        </div>
      </div>

      <form className="flex flex-col sm:flex-row gap-3" method="get">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari anggota, proyek, atau catatan..."
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        {q && (
          <a href="/evaluasi" className="inline-flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors shrink-0">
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
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Skor</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Tanggal</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Catatan</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {evaluations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Tidak ada evaluasi</p>
                  <p className="text-sm mt-1">Ubah filter atau buat evaluasi baru</p>
                </td>
              </tr>
            ) : (
              evaluations.map((e) => (
                <tr key={e.id_evaluasi} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-4">
                    <p className="font-medium text-foreground">{e.anggota?.nama ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{e.anggota?.email ?? e.id_anggota.trim()}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-foreground hidden md:table-cell">{e.proyek?.nama_proyek ?? e.id_proyek.trim()}</td>
                  <td className="px-4 py-4"><span className={`text-xl font-bold ${getScoreColor(e.skor_kinerja)}`}>{e.skor_kinerja}</span></td>
                  <td className="px-4 py-4 text-sm text-foreground">{formatDate(e.tanggal_evaluasi)}</td>
                  <td className="px-4 py-4 text-sm text-muted-foreground max-w-xs truncate hidden lg:table-cell">{e.catatan_review ?? "—"}</td>
                  <td className="px-4 py-4 hidden lg:table-cell">
                    <Link href={`/evaluasi/${e.id_evaluasi}/edit`} className="text-sm font-medium text-primary-600 hover:text-primary-700">Edit</Link>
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
