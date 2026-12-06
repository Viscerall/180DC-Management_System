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

export default async function CreateEvaluasiPage() {
  const [proyekList, anggotaList] = await Promise.all([getProyekList(), getAnggotaList()]);
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/evaluasi" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Evaluasi
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Evaluasi Baru</h1>
      </div>

      <form action={async (formData: FormData) => {
        "use server";
        const supabase = await createClient();

        const id_proyek = formData.get("id_proyek")?.toString().trim();
        const id_anggota = formData.get("id_anggota")?.toString().trim();
        const skor_kinerja = parseInt(formData.get("skor_kinerja")?.toString() ?? "", 10);
        const catatan_review = formData.get("catatan_review")?.toString().trim() || null;
        const tanggal_evaluasi = formData.get("tanggal_evaluasi")?.toString();

        if (!id_proyek) throw new Error("Proyek wajib dipilih");
        if (!id_anggota) throw new Error("Anggota wajib dipilih");
        if (isNaN(skor_kinerja) || skor_kinerja < 0 || skor_kinerja > 100) throw new Error("Skor kinerja wajib diisi (0-100)");
        if (!tanggal_evaluasi) throw new Error("Tanggal evaluasi wajib diisi");

        const { error } = await supabase.from("evaluasi_kinerja").insert({
          id_proyek,
          id_anggota,
          skor_kinerja,
          catatan_review,
          tanggal_evaluasi,
        });

        if (error) throw new Error(error.message);

        redirect("/evaluasi");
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
            <label htmlFor="skor_kinerja" className="block text-sm font-medium text-foreground mb-1">Skor Kinerja (0-100) *</label>
            <input type="number" name="skor_kinerja" id="skor_kinerja" required min="0" max="100" placeholder="85" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="catatan_review" className="block text-sm font-medium text-foreground mb-1">Catatan Review</label>
            <textarea name="catatan_review" id="catatan_review" rows={3} placeholder="Catatan tambahan..." className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"></textarea>
          </div>

          <div>
            <label htmlFor="tanggal_evaluasi" className="block text-sm font-medium text-foreground mb-1">Tanggal Evaluasi *</label>
            <input type="date" name="tanggal_evaluasi" id="tanggal_evaluasi" required max={today} value={today} className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/evaluasi" className="px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">Simpan Evaluasi</button>
          </div>
        </div>
      </form>
    </div>
  );
}