import { createClient } from "@/lib/supabase/server";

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
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function getScoreColor(score: number): string {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-yellow-600 dark:text-yellow-400";
  return "text-red-600 dark:text-red-400";
}

export default async function EvaluasiPage() {
  const evaluations = await getEvaluations();
  const avgScore = evaluations.length > 0 ? (evaluations.reduce((sum, e) => sum + e.skor_kinerja, 0) / evaluations.length).toFixed(1) : "—";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Evaluasi Kinerja</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Riwayat evaluasi performa anggota proyek</p>
        </div>
        <div className="text-center bg-gray-100 dark:bg-gray-800 rounded-xl p-4 min-w-[120px]">
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{avgScore}</p>
          <p className="text-sm text-gray-500">Rata-rata Skor</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Anggota</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proyek</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {evaluations.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Belum ada evaluasi.</td></tr>
            ) : (
              evaluations.map((e) => (
                <tr key={e.id_evaluasi}>
                  <td className="px-6 py-4"><p className="font-medium text-gray-900 dark:text-white">{e.anggota?.nama ?? "—"}</p><p className="text-xs text-gray-500">{e.anggota?.email ?? e.id_anggota.trim()}</p></td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{e.proyek?.nama_proyek ?? e.id_proyek.trim()}</td>
                  <td className="px-6 py-4"><span className={`text-xl font-bold ${getScoreColor(e.skor_kinerja)}`}>{e.skor_kinerja}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{formatDate(e.tanggal_evaluasi)}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 max-w-xs truncate">{e.catatan_review ?? "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
