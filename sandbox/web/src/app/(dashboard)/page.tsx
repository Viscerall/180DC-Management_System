import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  Users,
  FolderKanban,
  FileText,
  Star,
  AlertCircle,
} from "lucide-react";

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
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusBadge(status: string): string {
  const key = status.trim();
  const statuses: Record<string, string> = {
    Active: "bg-primary-100 text-primary-700",
    Completed: "bg-blue-100 text-blue-700",
    "Under Review": "bg-yellow-100 text-yellow-800",
    Proposed: "bg-gray-100 text-gray-700",
    "To Do": "bg-gray-100 text-gray-700",
    "In Progress": "bg-blue-100 text-blue-700",
  };
  return statuses[key] ?? "bg-gray-100 text-gray-700";
}

function isOverdue(dateStr: string): boolean {
  const due = new Date(dateStr);
  const now = new Date();
  return due < now;
}

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();

  return (
    <div className="max-w-[1200px] space-y-6">
      {/* Page title with gradient underline */}
      <div>
        <h1
          className="text-2xl md:text-3xl font-bold text-foreground pb-3"
          style={{
            background:
              "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px",
          }}
        >
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Ringkasan operasional 180DC IPB
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Anggota"
          value={metrics.total_anggota}
          subtitle="Seluruh anggota"
          icon={Users}
        />
        <StatCard
          title="Total Proyek"
          value={metrics.total_proyek}
          subtitle={`${metrics.active_proyek} aktif`}
          icon={FolderKanban}
        />
        <StatCard
          title="Deliverable"
          value={metrics.total_deliverable}
          subtitle={`${metrics.pending_deliverable} belum selesai`}
          icon={FileText}
        />
        <StatCard
          title="Evaluasi"
          value={metrics.total_evaluasi}
          subtitle={`Rata-rata skor ${metrics.avg_score}`}
          icon={Star}
        />
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Proyek Terbaru
          </h2>
          <div className="space-y-3">
            {metrics.recent_projects.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-muted-foreground">
                <FolderKanban size={32} className="mb-2 text-primary-400" />
                <p className="text-sm">Belum ada proyek</p>
              </div>
            ) : (
              metrics.recent_projects.map((p) => (
                <Link
                  key={p.id_proyek}
                  href={`/proyek/${encodeURIComponent(p.id_proyek.trim())}`}
                  className="block p-4 border border-border rounded-lg hover:bg-primary-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground">
                        {p.nama_proyek}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDate(p.tanggal_mulai)}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium shrink-0 ${getStatusBadge(
                        p.status_proyek
                      )}`}
                    >
                      {p.status_proyek.trim()}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="bg-surface rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Tenggat Mendatang
          </h2>
          <div className="space-y-3">
            {metrics.upcoming_deadlines.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-muted-foreground">
                <AlertCircle size={32} className="mb-2 text-primary-400" />
                <p className="text-sm">Tidak ada tenggat mendatang</p>
              </div>
            ) : (
              metrics.upcoming_deadlines.map((d) => (
                <div
                  key={`${d.id_proyek}-${d.id_deliverable}`}
                  className="p-4 border border-border rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground">
                        {d.nama_tugas}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {d.id_proyek.trim()}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-medium text-foreground">
                        {formatDate(d.tenggat_waktu)}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5 justify-end">
                        {isOverdue(d.tenggat_waktu) && (
                          <span className="text-xs font-medium text-red-600">
                            Terlambat
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(
                            d.status_tugas
                          )}`}
                        >
                          {d.status_tugas.trim()}
                        </span>
                      </div>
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

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ElementType;
}) {
  return (
    <div className="bg-surface rounded-lg border border-border p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-4xl font-bold text-foreground mt-1">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center shrink-0">
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );
}
