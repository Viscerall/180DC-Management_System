import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

const today = new Date().toISOString().split("T")[0];

export default function CreateAnggotaPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/anggota" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Anggota
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Anggota Baru</h1>
      </div>

      <form action={async (formData: FormData) => {
        "use server";
        const supabase = await createClient();

        const nama = formData.get("nama")?.toString().trim();
        const email = formData.get("email")?.toString().trim().toLowerCase();
        const no_hp = formData.get("no_hp")?.toString().trim() || null;
        const tanggal_bergabung = formData.get("tanggal_bergabung")?.toString();
        const jenis = formData.get("jenis")?.toString().trim();
        const jabatan_functional = formData.get("jabatan_functional")?.toString().trim() || null;
        const tingkat_keahlian = formData.get("tingkat_keahlian")?.toString().trim() || null;
        const batch_probation = formData.get("batch_probation")?.toString().trim() || null;

        if (!nama) throw new Error("Nama wajib diisi");
        if (!email) throw new Error("Email wajib diisi");
        if (!tanggal_bergabung) throw new Error("Tanggal bergabung wajib diisi");
        if (!jenis) throw new Error("Jenis anggota wajib dipilih");

        const { data: existing } = await supabase.from("anggota").select("id_anggota").eq("email", email).single();
        if (existing) throw new Error("Email sudah terdaftar");

        const { data: maxId } = await supabase.from("anggota").select("id_anggota").order("id_anggota", { ascending: false }).limit(1);
        let nextNum = 1;
        if (maxId && maxId.length > 0) {
          const match = maxId[0].id_anggota.match(/ANG(\d+)/);
          if (match) nextNum = parseInt(match[1], 10) + 1;
        }
        const newId = `ANG${String(nextNum).padStart(3, "0")}`;

        const { error: anggotaError } = await supabase.from("anggota").insert({
          id_anggota: newId,
          nama,
          email,
          no_hp,
          tanggal_bergabung,
        });

        if (anggotaError) throw new Error(anggotaError.message);

        if (jenis === "tetap") {
          if (!jabatan_functional) throw new Error("Jabatan fungsional wajib diisi untuk Anggota Tetap");
          if (!tingkat_keahlian) throw new Error("Tingkat keahlian wajib diisi untuk Anggota Tetap");
          const { error } = await supabase.from("anggota_tetap").insert({
            id_anggota: newId,
            jabatan_functional,
            tingkat_keahlian,
          });
          if (error) throw new Error(error.message);
        } else if (jenis === "probies") {
          if (!batch_probation) throw new Error("Batch probation wajib diisi untuk Probies");
          const { error } = await supabase.from("probies").insert({
            id_anggota: newId,
            batch_probation,
            status_lulus: "Belum",
          });
          if (error) throw new Error(error.message);
        }

        redirect("/anggota");
      }}>
        <div className="bg-surface rounded-lg border border-border p-6 space-y-4">
          <div>
            <label htmlFor="nama" className="block text-sm font-medium text-foreground mb-1">Nama *</label>
            <input type="text" name="nama" id="nama" required placeholder="Nama lengkap" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">Email *</label>
            <input type="email" name="email" id="email" required placeholder="email@domain.com" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="no_hp" className="block text-sm font-medium text-foreground mb-1">No. HP</label>
            <input type="tel" name="no_hp" id="no_hp" placeholder="08xxxxxxxxxx" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="tanggal_bergabung" className="block text-sm font-medium text-foreground mb-1">Tanggal Bergabung *</label>
            <input type="date" name="tanggal_bergabung" id="tanggal_bergabung" required max={today} value={today} className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Jenis Anggota *</label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="jenis" value="tetap" className="text-primary-600 focus:ring-primary-500" required />
                <span className="text-foreground">Anggota Tetap</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="jenis" value="probies" className="text-primary-600 focus:ring-primary-500" />
                <span className="text-foreground">Probies</span>
              </label>
            </div>
          </div>

          <div id="tetap-fields" className="space-y-4 hidden">
            <div>
              <label htmlFor="jabatan_functional" className="block text-sm font-medium text-foreground mb-1">Jabatan Fungsional *</label>
              <input type="text" name="jabatan_functional" id="jabatan_functional" placeholder="Contoh: Senior Consultant" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>
            <div>
              <label htmlFor="tingkat_keahlian" className="block text-sm font-medium text-foreground mb-1">Tingkat Keahlian *</label>
              <input type="text" name="tingkat_keahlian" id="tingkat_keahlian" placeholder="Contoh: Expert" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>
          </div>

          <div id="probies-fields" className="space-y-4 hidden">
            <div>
              <label htmlFor="batch_probation" className="block text-sm font-medium text-foreground mb-1">Batch Probation *</label>
              <input type="text" name="batch_probation" id="batch_probation" placeholder="Contoh: Batch 12" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
            </div>
          </div>

          <script dangerouslySetInnerHTML={{
            __html: `
              const jenisRadios = document.querySelectorAll('input[name="jenis"]');
              const tetapFields = document.getElementById('tetap-fields');
              const probiesFields = document.getElementById('probies-fields');
              jenisRadios.forEach(r => r.addEventListener('change', () => {
                if (r.value === 'tetap') {
                  tetapFields.classList.remove('hidden');
                  probiesFields.classList.add('hidden');
                } else {
                  tetapFields.classList.add('hidden');
                  probiesFields.classList.remove('hidden');
                }
              }));
            `
          }} />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/anggota" className="px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">Simpan Anggota</button>
          </div>
        </div>
      </form>
    </div>
  );
}