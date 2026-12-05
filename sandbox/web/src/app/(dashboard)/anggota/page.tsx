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

export default async function AnggotaPage() {
  const members = await getMembers();
  const stats = {
    total: members.length,
    tetap: members.filter((m) => m.anggota_tetap).length,
    probies: members.filter((m) => m.probies).length,
    linked: members.filter((m) => m.auth_user_id).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manajemen Anggota</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Daftar seluruh anggota 180DC</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total Anggota" value={stats.total} />
        <Stat label="Anggota Tetap" value={stats.tetap} />
        <Stat label="Probies" value={stats.probies} />
        <Stat label="Auth Linked" value={stats.linked} />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jenis</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jabatan / Batch</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auth</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {members.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">Belum ada anggota.</td></tr>
            ) : (
              members.map((m) => (
                <tr key={m.id_anggota}>
                  <td className="px-6 py-4 font-mono text-sm">{m.id_anggota.trim()}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{m.nama}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{m.email}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${m.anggota_tetap ? "bg-blue-100 text-blue-800" : m.probies ? "bg-purple-100 text-purple-800" : "bg-gray-100 text-gray-800"}`}>{m.anggota_tetap ? "Tetap" : m.probies ? "Probies" : "—"}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">{m.anggota_tetap ? `${m.anggota_tetap.jabatan_functional} · ${m.anggota_tetap.tingkat_keahlian}` : m.probies ? `${m.probies.batch_probation} · lulus ${m.probies.status_lulus.trim()}` : "—"}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${m.auth_user_id ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>{m.auth_user_id ? "Linked" : "Belum"}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
    </div>
  );
}
