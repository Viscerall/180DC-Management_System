import { createClient } from "@/lib/supabase/server";

interface Member {
  id_anggota: string;
  nama: string;
  email: string;
  no_hp: string | null;
  tanggal_bergabung: string;
  auth_user_id: string | null;
  anggota_tetap?: { jabatan_functional: string; tingkat_keahlian: string } | null;
  probies?: { batch_probation: string; status_lulus: string } | null;
}

async function getMembers(): Promise<Member[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("anggota").select("*, anggota_tetap ( jabatan_functional, tingkat_keahlian ), probies ( batch_probation, status_lulus )").order("id_anggota", { ascending: true });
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

export default async function AnggotaPage() {
  const members = await getMembers();
  const stats = {
    total: members.length,
    tetap: members.filter((m) => m.anggota_tetap).length,
    probies: members.filter((m) => m.probies).length,
    linked: members.filter((m) => m.auth_user_id).length,
  };

  return (
    <div className="max-w-[1200px] space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Manajemen Anggota</h1>
        <p className="text-sm text-muted-foreground mt-2">Daftar seluruh anggota 180DC</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total Anggota" value={stats.total} />
        <Stat label="Anggota Tetap" value={stats.tetap} />
        <Stat label="Probies" value={stats.probies} />
        <Stat label="Auth Linked" value={stats.linked} />
      </div>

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
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="text-lg font-medium">Belum ada anggota</p>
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
