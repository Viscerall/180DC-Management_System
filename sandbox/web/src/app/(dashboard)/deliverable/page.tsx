import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { AlertCircle } from "lucide-react";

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
    Completed: "bg-green-100 text-green-700",
    "In Progress": "bg-yellow-100 text-yellow-800",
    "To Do": "bg-gray-100 text-gray-700",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-700";
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return format(new Date(dateStr), "d MMM yyyy", { locale: id });
}

function isOverdue(dateStr: string | null, status: string): boolean {
  if (!dateStr || status.trim() === "Completed") return false;
  return new Date(dateStr) < new Date();
}

export default async function DeliverablePage() {
  const deliverables = await getDeliverables();

  return (
    <div className="max-w-[1200px] space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Deliverables</h1>
        <p className="text-sm text-muted-foreground mt-2">Daftar tugas dan hasil akhir proyek</p>
      </div>

      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Deliverable</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Deadline</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deliverables.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Belum ada deliverable</p>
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
