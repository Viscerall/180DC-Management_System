import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

async function getProyekList(): Promise<{ id_proyek: string; nama_proyek: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  return (data as { id_proyek: string; nama_proyek: string }[]) ?? [];
}

async function getAnggotaList(): Promise<{ id_anggota: string; nama: string; email: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("anggota").select("id_anggota, nama, email").order("nama");
  return (data as { id_anggota: string; nama: string; email: string }[]) ?? [];
}

const PERAN_OPTIONS = ["Project Leader", "Consultant", "Analyst", "Researcher", "Other"];

export default async function CreatePenugasanPage() {
  const [proyekList, anggotaList] = await Promise.all([getProyekList(), getAnggotaList()]);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/penugasan" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Penugasan
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Penugasan Baru</h1>
      </div>

      <form action={async (formData: FormData) => {
        "use server";
        const supabase = await createClient();

        const id_proyek = formData.get("id_proyek")?.toString().trim();
        const id_anggota = formData.get("id_anggota")?.toString().trim();
        const peran = formData.get("peran")?.toString().trim();

        if (!id_proyek) throw new Error("Proyek wajib dipilih");
        if (!id_anggota) throw new Error("Anggota wajib dipilih");
        if (!peran) throw new Error("Peran wajib dipilih");

        const { error } = await supabase.from("penugasan_anggota").insert({
          id_proyek,
          id_anggota,
          peran,
        });

        if (error) throw new Error(error.message);

        redirect("/penugasan");
      }}>
        <div className="bg-surface rounded-lg border border-border p-6 space-y-4">
          <div>
            <label htmlFor="id_proyek" className="block text-sm font-medium text-foreground mb-1">Proyek *</label>
            <select name="id_proyek" id="id_proyek" required className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="">Pilih proyek</option>
              {proyekList.map((p) => (
                <option key={p.id_proyek} value={p.id_proyek.trim()}>{p.nama_proyek}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="id_anggota" className="block text-sm font-medium text-foreground mb-1">Anggota *</label>
            <select name="id_anggota" id="id_anggota" required className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="">Pilih anggota</option>
              {anggotaList.map((a) => (
                <option key={a.id_anggota} value={a.id_anggota.trim()}>{a.nama} ({a.email})</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="peran" className="block text-sm font-medium text-foreground mb-1">Peran *</label>
            <select name="peran" id="peran" required className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="">Pilih peran</option>
              {PERAN_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/penugasan" className="px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">Simpan Penugasan</button>
          </div>
        </div>
      </form>
    </div>
  );
}