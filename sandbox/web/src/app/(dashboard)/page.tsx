import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

interface DashboardMetrics {
  total_anggota: number;
  total_proyek: number;
  active_proyek: number;
  total_deliverable: number;
  pending_deliverable: number;
  total_evaluasi: number;
  avg_score: number;
  recent_projects: Array<{
    id_proyek: string;
    nama_proyek: string;
    status_proyek: string;
    tanggal_mulai: string;
    tanggal_selesai: string | null;
  }>;
  upcoming_deadlines: Array<{
    id_deliverable: number;
    nama_tugas: string;
    tenggat_waktu: string;
    status_tugas: string;
    id_proyek: string;
  }>;
}

async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_dashboard_metrics");
  if (error) {
    console.error("Dashboard metrics error:", error);
    return {
      total_anggota: 0,
      total_proyek: 0,
      active_proyek: 0,
      total_deliverable: 0,
      pending_deliverable: 0,
      total_evaluasi: 0,
      avg_score: 0,
      recent_projects: [],
      upcoming_deadlines: [],
    };
  }
  return data as DashboardMetrics;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Active: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    Completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    "Under Review": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    Proposed: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    "To Do": "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    "In Progress": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
}

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Ringkasan operasional 180DC IPB</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Anggota" value={metrics.total_anggota} subtitle="Seluruh anggota" icon="👥" />
        <StatCard title="Total Proyek" value={metrics.total_proyek} subtitle={`${metrics.active_proyek} aktif`} icon="📁" />
        <StatCard title="Deliverable" value={metrics.total_deliverable} subtitle={`${metrics.pending_deliverable} belum selesai`} icon="📋" />
        <StatCard title="Evaluasi" value={metrics.total_evaluasi} subtitle={`Rata-rata skor ${metrics.avg_score}`} icon="⭐" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Proyek Terbaru</h2>
          <div className="space-y-3">
            {metrics.recent_projects.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">Belum ada proyek</p>
            ) : (
              metrics.recent_projects.map((p) => (
                <Link key={p.id_proyek} href={`/proyek/${encodeURIComponent(p.id_proyek.trim())}`} className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">{p.nama_proyek}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{formatDate(p.tanggal_mulai)}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(p.status_proyek)}`}>{p.status_proyek.trim()}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tenggat Mendatang</h2>
          <div className="space-y-3">
            {metrics.upcoming_deadlines.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">Tidak ada tenggat mendatang</p>
            ) : (
              metrics.upcoming_deadlines.map((d) => (
                <div key={`${d.id_proyek}-${d.id_deliverable}`} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">{d.nama_tugas}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{d.id_proyek.trim()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{formatDate(d.tenggat_waktu)}</p>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(d.status_tugas)}`}>{d.status_tugas.trim()}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon }: { title: string; value: number; subtitle: string; icon: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  );
}
