import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

async function getProyekList(): Promise<{ id_proyek: string; nama_proyek: string }[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  return (data as { id_proyek: string; nama_proyek: string }[]) ?? [];
}

export default async function CreateDeliverablePage() {
  const proyekList = await getProyekList();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/deliverable" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Deliverable
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Deliverable Baru</h1>
      </div>

      <form action={async (formData: FormData) => {
        "use server";
        const supabase = await createClient();

        const id_proyek = formData.get("id_proyek")?.toString().trim();
        const nama_tugas = formData.get("nama_tugas")?.toString().trim();
        const tenggat_waktu = formData.get("tenggat_waktu")?.toString();
        const status_tugas = formData.get("status_tugas")?.toString().trim();

        if (!id_proyek) throw new Error("Proyek wajib dipilih");
        if (!nama_tugas) throw new Error("Nama tugas wajib diisi");
        if (!tenggat_waktu) throw new Error("Tenggat waktu wajib diisi");
        if (!status_tugas) throw new Error("Status tugas wajib dipilih");

        const { error } = await supabase.from("deliverable").insert({
          id_proyek,
          nama_tugas,
          tenggat_waktu,
          status_tugas,
        });

        if (error) throw new Error(error.message);

        redirect("/deliverable");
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
            <label htmlFor="nama_tugas" className="block text-sm font-medium text-foreground mb-1">Nama Tugas *</label>
            <input type="text" name="nama_tugas" id="nama_tugas" required placeholder="Contoh: Final Report" className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="tenggat_waktu" className="block text-sm font-medium text-foreground mb-1">Tenggat Waktu *</label>
            <input type="date" name="tenggat_waktu" id="tenggat_waktu" required className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="status_tugas" className="block text-sm font-medium text-foreground mb-1">Status *</label>
            <select name="status_tugas" id="status_tugas" required className="w-full px-4 py-2 bg-surface border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Under Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Link href="/deliverable" className="px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
            <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">Simpan Deliverable</button>
          </div>
        </div>
      </form>
    </div>
  );
}