import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

interface Assignment {
  id_anggota: string;
  id_proyek: string;
  peran: string;
  anggota?: { nama: string; email: string } | null;
  proyek?: { nama_proyek: string; status_proyek: string } | null;
}

async function getAssignments(): Promise<Assignment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("penugasan_anggota").select("*, anggota ( nama, email ), proyek ( nama_proyek, status_proyek )").order("id_proyek", { ascending: true });
  if (error) {
    console.error("Get assignments error:", error);
    return [];
  }
  return data as Assignment[];
}

export default async function PenugasanPage() {
  const assignments = await getAssignments();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Penugasan Anggota</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manajemen penugasan anggota ke proyek</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Anggota</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proyek</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Peran</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status Proyek</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {assignments.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500">Belum ada penugasan.</td></tr>
            ) : (
              assignments.map((a) => (
                <tr key={`${a.id_anggota}-${a.id_proyek}`}>
                  <td className="px-6 py-4"><p className="font-medium text-gray-900 dark:text-white">{a.anggota?.nama ?? "—"}</p><p className="text-xs text-gray-500">{a.anggota?.email ?? a.id_anggota.trim()}</p></td>
                  <td className="px-6 py-4"><Link href={`/proyek/${encodeURIComponent(a.id_proyek.trim())}`} className="text-sm text-primary-600 font-medium">{a.proyek?.nama_proyek ?? a.id_proyek.trim()}</Link></td>
                  <td className="px-6 py-4"><span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">{a.peran}</span></td>
                  <td className="px-6 py-4"><span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">{a.proyek?.status_proyek?.trim() ?? "—"}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
