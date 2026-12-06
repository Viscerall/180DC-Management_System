import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { updateDeliverable } from "@/app/(dashboard)/deliverable/actions";

interface Deliverable {
  id_deliverable: number;
  id_proyek: string;
  nama_tugas: string;
  tenggat_waktu: string | null;
  status_tugas: string;
}

interface Project {
  id_proyek: string;
  nama_proyek: string;
}

async function getDeliverable(id_deliverable: number): Promise<Deliverable | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("deliverable").select("*").eq("id_deliverable", id_deliverable).single();
  if (error || !data) return null;
  return data as Deliverable;
}

async function getProyekList(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  if (error) return [];
  return (data as Project[]) ?? [];
}

interface EditDeliverablePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditDeliverablePage({ params }: EditDeliverablePageProps) {
  const { id } = await params;
  const [deliverable, proyekList] = await Promise.all([getDeliverable(parseInt(id, 10)), getProyekList()]);

  if (!deliverable) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/deliverable" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
          <ArrowLeft size={18} /> Kembali
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Edit Deliverable</h1>
          <p className="text-sm text-muted-foreground mt-2">Perbarui informasi: {deliverable.nama_tugas}</p>
        </div>
      </div>

      <form action={(formData) => updateDeliverable(id, formData)} className="space-y-5 bg-surface rounded-lg border border-border p-6">
        <div>
          <label htmlFor="id_proyek" className="block text-sm font-medium text-foreground mb-1.5">Proyek <span className="text-red-500">*</span></label>
          <select id="id_proyek" name="id_proyek" required defaultValue={deliverable.id_proyek} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih proyek</option>
            {proyekList.map((p) => (
              <option key={p.id_proyek} value={p.id_proyek.trim()}>{p.nama_proyek}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="nama_tugas" className="block text-sm font-medium text-foreground mb-1.5">Nama Tugas <span className="text-red-500">*</span></label>
          <input type="text" id="nama_tugas" name="nama_tugas" required defaultValue={deliverable.nama_tugas} placeholder="Contoh: Final Report" className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="tenggat_waktu" className="block text-sm font-medium text-foreground mb-1.5">Tenggat Waktu <span className="text-red-500">*</span></label>
          <input type="date" id="tenggat_waktu" name="tenggat_waktu" required defaultValue={deliverable.tenggat_waktu ?? ""} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="status_tugas" className="block text-sm font-medium text-foreground mb-1.5">Status <span className="text-red-500">*</span></label>
          <select id="status_tugas" name="status_tugas" required defaultValue={deliverable.status_tugas.trim()} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Under Review">Under Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link href="/deliverable" className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
            <Plus size={18} /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}