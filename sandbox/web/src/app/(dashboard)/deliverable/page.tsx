import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

interface Deliverable {
  id_proyek: string;
  id_deliverable: number;
  nama_tugas: string;
  tenggat_waktu: string | null;
  status_tugas: string;
  proyek?: { nama_proyek: string; status_proyek: string } | null;
}

async function getDeliverables(): Promise<Deliverable[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("deliverable").select("*, proyek ( nama_proyek, status_proyek )").order("tenggat_waktu", { ascending: true });
  if (error) {
    console.error("Get deliverables error:", error);
    return [];
  }
  return data as Deliverable[];
}

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    "In Progress": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    "To Do": "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function isOverdue(dateStr: string | null, status: string): boolean {
  if (!dateStr || status.trim() === "Completed") return false;
  return new Date(dateStr) < new Date();
}

export default async function DeliverablePage() {
  const deliverables = await getDeliverables();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Deliverables</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Daftar tugas dan hasil akhir proyek</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deliverable</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Proyek</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deadline</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {deliverables.length === 0 ? (
              <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500">Belum ada deliverable.</td></tr>
            ) : (
              deliverables.map((d) => {
                const overdue = isOverdue(d.tenggat_waktu, d.status_tugas);
                return (
                  <tr key={`${d.id_proyek}-${d.id_deliverable}`}>
                    <td className="px-6 py-4"><p className="font-medium text-gray-900 dark:text-white">{d.nama_tugas}</p><p className="text-xs text-gray-500">#{d.id_deliverable}</p></td>
                    <td className="px-6 py-4"><Link href={`/proyek/${encodeURIComponent(d.id_proyek.trim())}`} className="text-sm text-primary-600 font-medium">{d.proyek?.nama_proyek ?? d.id_proyek.trim()}</Link></td>
                    <td className="px-6 py-4"><span className={overdue ? "text-red-600 font-medium" : "text-gray-900 dark:text-white"}>{formatDate(d.tenggat_waktu)}{overdue && " (Terlambat)"}</span></td>
                    <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(d.status_tugas)}`}>{d.status_tugas.trim()}</span></td>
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
