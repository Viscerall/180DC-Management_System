import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Search, X } from "lucide-react";

interface Member {
  id_anggota: string;
  nama: string;
  email: string;
  no_hp: string | null;
  tanggal_bergabung: string;
  auth_user_id: string | null;
  keahlian: string | null;
  peran: string | null;
  anggota_tetap?: { jabatan_functional: string; tingkat_keahlian: string } | null;
  probies?: { batch_probation: string; status_lulus: string } | null;
}

async function getMembers(search: string, jenis: string): Promise<Member[]> {
  const supabase = await createClient();

  let query = supabase
    .from("anggota")
    .select("*, anggota_tetap ( jabatan_functional, tingkat_keahlian ), probies ( batch_probation, status_lulus )")
    .order("id_anggota", { ascending: true });

  if (search) {
    query = query.or(`nama.ilike.%${search}%,email.ilike.%${search}%`);
  }
  if (jenis === "tetap") {
    const { data: tetapIds, error: te } = await supabase.from("anggota_tetap").select("id_anggota");
    if (!te && tetapIds?.length) {
      query = query.in("id_anggota", tetapIds.map((r) => r.id_anggota));
    } else if (tetapIds?.length === 0) {
      // No tetap members exist, return empty
      return [];
    }
  } else if (jenis === "probies") {
    const { data: probIds, error: pe } = await supabase.from("probies").select("id_anggota");
    if (!pe && probIds?.length) {
      query = query.in("id_anggota", probIds.map((r) => r.id_anggota));
    } else if (probIds?.length === 0) {
      return [];
    }
  }

  const { data, error } = await query;
  if (error) {
    console.error("Get members error:", error);
    return [];
  }
  return data as Member[];
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-surface rounded-lg border border-border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
    </div>
  );
}

interface AnggotaPageProps {
  searchParams: Promise<{ q?: string; jenis?: string }>;
}

export default async function AnggotaPage({ searchParams }: AnggotaPageProps) {
  const { q = "", jenis = "" } = await searchParams;
  const members = await getMembers(q, jenis);
  const stats = {
    total: members.length,
    tetap: members.filter((m) => m.anggota_tetap).length,
    probies: members.filter((m) => m.probies).length,
    linked: members.filter((m) => m.auth_user_id).length,
  };

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Manajemen Anggota</h1>
          <p className="text-sm text-muted-foreground mt-2">Daftar seluruh anggota 180DC</p>
        </div>
        <Link href="/anggota/create" className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shrink-0">
          <Plus size={18} />
          Tambah Anggota
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total Anggota" value={stats.total} />
        <Stat label="Anggota Tetap" value={stats.tetap} />
        <Stat label="Probies" value={stats.probies} />
        <Stat label="Auth Linked" value={stats.linked} />
      </div>

      <form className="flex flex-col sm:flex-row gap-3" method="get">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari nama atau email..."
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <select
          name="jenis"
          defaultValue={jenis}
          className="px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent shrink-0"
        >
          <option value="">Semua jenis</option>
          <option value="tetap">Anggota Tetap</option>
          <option value="probies">Probies</option>
        </select>
        {(q || jenis) && (
          <a href="/anggota" className="inline-flex items-center gap-1.5 px-4 py-2 bg-muted text-muted-foreground rounded-lg font-medium hover:bg-muted/80 transition-colors shrink-0">
            <X size={16} /> Reset
          </a>
        )}
        <button type="submit" className="inline-flex items-center px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors shrink-0">
          Filter
        </button>
      </form>

      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">ID</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Nama</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden md:table-cell">Email</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground">Jenis</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Jabatan / Batch</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden xl:table-cell">Auth</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-foreground hidden lg:table-cell">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Tidak ada anggota</p>
                  <p className="text-sm mt-1">Ubah filter atau tambah anggota baru</p>
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.id_anggota} className="hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-4 font-mono text-sm text-foreground">{m.id_anggota.trim()}</td>
                  <td className="px-4 py-4 font-medium text-foreground">{m.nama}</td>
                  <td className="px-4 py-4 text-sm text-muted-foreground hidden md:table-cell">{m.email}</td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${m.anggota_tetap ? "bg-blue-100 text-blue-700" : m.probies ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-700"}`}>
                      {m.anggota_tetap ? "Tetap" : m.probies ? "Probies" : "—"}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-muted-foreground hidden lg:table-cell">{m.anggota_tetap ? `${m.anggota_tetap.jabatan_functional} · ${m.anggota_tetap.tingkat_keahlian}` : m.probies ? `${m.probies.batch_probation} · lulus ${m.probies.status_lulus.trim()}` : "—"}</td>
                  <td className="px-4 py-4 hidden xl:table-cell"><span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${m.auth_user_id ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{m.auth_user_id ? "Linked" : "Belum"}</span></td>
                  <td className="px-4 py-4 hidden lg:table-cell">
                    <Link href={`/anggota/${m.id_anggota.trim()}/edit`} className="text-sm font-medium text-primary-600 hover:text-primary-700">Edit</Link>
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
