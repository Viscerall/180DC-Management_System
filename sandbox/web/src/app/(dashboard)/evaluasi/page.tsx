import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { id } from "date-fns/locale";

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

async function getEvaluations(): Promise<Evaluation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("evaluasi_kinerja").select("*, anggota ( nama, email ), proyek ( nama_proyek )").order("tanggal_evaluasi", { ascending: false });
  if (error) {
    console.error("Get evaluations error:", error);
    return [];
  }
  return data as Evaluation[];
}

function formatDate(dateStr: string): string {
  return format(new Date(dateStr), "d MMM yyyy", { locale: id });
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  return "text-red-600";
}

export default async function EvaluasiPage() {
  const evaluations = await getEvaluations();
  const avgScore = evaluations.length > 0 ? (evaluations.reduce((sum, e) => sum + e.skor_kinerja, 0) / evaluations.length).toFixed(1) : "—";

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Evaluasi Kinerja</h1>
          <p className="text-sm text-muted-foreground mt-2">Riwayat evaluasi performa anggota proyek</p>
        </div>
        <div className="text-center bg-primary-50 rounded-lg p-4 min-w-[120px] shrink-0">
          <p className="text-3xl font-bold text-primary-700">{avgScore}</p>
          <p className="text-sm text-muted-foreground">Rata-rata Skor</p>
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Anggota</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Skor</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Tanggal</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {evaluations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Belum ada evaluasi</p>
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
