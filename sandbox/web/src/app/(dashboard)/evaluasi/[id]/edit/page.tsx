import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { updateEvaluasi } from "@/app/(dashboard)/evaluasi/actions";

interface Evaluasi {
  id_evaluasi: number;
  id_proyek: string;
  id_anggota: string;
  skor_kinerja: number;
  catatan_review: string | null;
  tanggal_evaluasi: string;
}

interface Project {
  id_proyek: string;
  nama_proyek: string;
}

interface Member {
  id_anggota: string;
  nama: string;
  email: string;
}

async function getEvaluasi(id_evaluasi: number): Promise<Evaluasi | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("evaluasi_kinerja").select("*").eq("id_evaluasi", id_evaluasi).single();
  if (error || !data) return null;
  return data as Evaluasi;
}

async function getProyekList(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("proyek").select("id_proyek, nama_proyek").order("nama_proyek");
  if (error) return [];
  return (data as Project[]) ?? [];
}

async function getAnggotaList(): Promise<Member[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("anggota").select("id_anggota, nama, email").order("nama");
  if (error) return [];
  return (data as Member[]) ?? [];
}

interface EditEvaluasiPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditEvaluasiPage({ params }: EditEvaluasiPageProps) {
  const { id } = await params;
  const [evaluasi, proyekList, anggotaList] = await Promise.all([
    getEvaluasi(parseInt(id, 10)),
    getProyekList(),
    getAnggotaList(),
  ]);

  if (!evaluasi) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/evaluasi" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
          <ArrowLeft size={18} /> Kembali
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Edit Evaluasi</h1>
          <p className="text-sm text-muted-foreground mt-2">Perbarui evaluasi: #{evaluasi.id_evaluasi}</p>
        </div>
      </div>

      <form action={(formData) => updateEvaluasi(id, formData)} className="space-y-5 bg-surface rounded-lg border border-border p-6">
        <div>
          <label htmlFor="id_proyek" className="block text-sm font-medium text-foreground mb-1.5">Proyek <span className="text-red-500">*</span></label>
          <select id="id_proyek" name="id_proyek" required defaultValue={evaluasi.id_proyek} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih proyek</option>
            {proyekList.map((p) => (
              <option key={p.id_proyek} value={p.id_proyek.trim()}>{p.nama_proyek}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="id_anggota" className="block text-sm font-medium text-foreground mb-1.5">Anggota <span className="text-red-500">*</span></label>
          <select id="id_anggota" name="id_anggota" required defaultValue={evaluasi.id_anggota} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih anggota</option>
            {anggotaList.map((a) => (
              <option key={a.id_anggota} value={a.id_anggota.trim()}>{a.nama} ({a.email})</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="skor_kinerja" className="block text-sm font-medium text-foreground mb-1.5">Skor Kinerja (0-100) <span className="text-red-500">*</span></label>
          <input type="number" id="skor_kinerja" name="skor_kinerja" required min="0" max="100" defaultValue={evaluasi.skor_kinerja} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="catatan_review" className="block text-sm font-medium text-foreground mb-1.5">Catatan Review</label>
          <textarea id="catatan_review" name="catatan_review" rows={3} defaultValue={evaluasi.catatan_review ?? ""} placeholder="Catatan tambahan..." className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="tanggal_evaluasi" className="block text-sm font-medium text-foreground mb-1.5">Tanggal Evaluasi <span className="text-red-500">*</span></label>
          <input type="date" id="tanggal_evaluasi" name="tanggal_evaluasi" required defaultValue={evaluasi.tanggal_evaluasi} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link href="/evaluasi" className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
            <Plus size={18} /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}