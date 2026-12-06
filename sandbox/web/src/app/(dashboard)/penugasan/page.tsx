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

export default async function PenugasanPage() {
  const assignments = await getAssignments();

  return (
    <div className="max-w-[1200px] space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Penugasan Anggota</h1>
        <p className="text-sm text-muted-foreground mt-2">Manajemen penugasan anggota ke proyek</p>
      </div>

      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Anggota</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Proyek</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Peran</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Status Proyek</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {assignments.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Belum ada penugasan</p>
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
