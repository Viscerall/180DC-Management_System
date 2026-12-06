import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { updateProject } from "@/app/(dashboard)/proyek/actions";

interface Project {
  id_proyek: string;
  id_klien: string;
  nama_proyek: string;
  tanggal_mulai: string;
  tanggal_selesai: string | null;
  status_proyek: string;
}

interface Klien {
  id_klien: string;
  nama_organisasi: string;
  jenis_organisasi: string;
}

async function getProject(id_proyek: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("*").eq("id_proyek", id_proyek).single();
  if (error || !data) return null;
  return data as Project;
}

async function getKlienList(): Promise<Klien[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("klien").select("id_klien, nama_organisasi, jenis_organisasi").order("id_klien");
  if (error) return [];
  return data as Klien[];
}

interface EditProyekPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProyekPage({ params }: EditProyekPageProps) {
  const { id } = await params;
  const [project, klienList] = await Promise.all([getProject(id), getKlienList()]);

  if (!project) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/proyek/${encodeURIComponent(id.trim())}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
          <ArrowLeft size={18} /> Kembali
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Edit Proyek</h1>
          <p className="text-sm text-muted-foreground mt-2">Perbarui informasi proyek: {project.nama_proyek}</p>
        </div>
      </div>

      <form action={(formData) => updateProject(id, formData)} className="space-y-5 bg-surface rounded-lg border border-border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label htmlFor="nama_proyek" className="block text-sm font-medium text-foreground mb-1.5">Nama Proyek <span className="text-red-500">*</span></label>
            <input type="text" id="nama_proyek" name="nama_proyek" required defaultValue={project.nama_proyek} placeholder="Contoh: Studi Kelayakan Digitalisasi UMKM" className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="id_klien" className="block text-sm font-medium text-foreground mb-1.5">Klien <span className="text-red-500">*</span></label>
            <select id="id_klien" name="id_klien" required defaultValue={project.id_klien} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="">Pilih Klien</option>
              {klienList.map((k) => (
                <option key={k.id_klien} value={k.id_klien}>{k.nama_organisasi} ({k.jenis_organisasi})</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tanggal_mulai" className="block text-sm font-medium text-foreground mb-1.5">Tanggal Mulai <span className="text-red-500">*</span></label>
            <input type="date" id="tanggal_mulai" name="tanggal_mulai" required defaultValue={project.tanggal_mulai} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div>
            <label htmlFor="tanggal_selesai" className="block text-sm font-medium text-foreground mb-1.5">Tanggal Selesai (Opsional)</label>
            <input type="date" id="tanggal_selesai" name="tanggal_selesai" defaultValue={project.tanggal_selesai ?? ""} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="status_proyek" className="block text-sm font-medium text-foreground mb-1.5">Status <span className="text-red-500">*</span></label>
            <select id="status_proyek" name="status_proyek" required defaultValue={project.status_proyek.trim()} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
              <option value="Proposed">Proposed</option>
              <option value="Active">Active</option>
              <option value="Under Review">Under Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link href={`/proyek/${encodeURIComponent(id.trim())}`} className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
            <Plus size={18} /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}