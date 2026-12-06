import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { updatePenugasan } from "@/app/(dashboard)/penugasan/actions";

interface Penugasan {
  id_anggota: string;
  id_proyek: string;
  peran: string;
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

async function getPenugasan(id_anggota: string, id_proyek: string): Promise<Penugasan | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("penugasan_anggota").select("*").eq("id_anggota", id_anggota).eq("id_proyek", id_proyek).single();
  if (error || !data) return null;
  return data as Penugasan;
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

const PERAN_OPTIONS = ["Project Leader", "Consultant", "Analyst", "Researcher", "Other"];

interface EditPenugasanPageProps {
  params: Promise<{ id_anggota: string; id_proyek: string }>;
}

export default async function EditPenugasanPage({ params }: EditPenugasanPageProps) {
  const { id_anggota, id_proyek } = await params;
  const [penugasan, proyekList, anggotaList] = await Promise.all([
    getPenugasan(id_anggota, id_proyek),
    getProyekList(),
    getAnggotaList(),
  ]);

  if (!penugasan) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/penugasan" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
          <ArrowLeft size={18} /> Kembali
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Edit Penugasan</h1>
          <p className="text-sm text-muted-foreground mt-2">Perbarui penugasan: {id_anggota.trim()} → {id_proyek.trim()}</p>
        </div>
      </div>

      <form action={(formData) => updatePenugasan(id_anggota, id_proyek, formData)} className="space-y-5 bg-surface rounded-lg border border-border p-6">
        <div>
          <label htmlFor="id_proyek" className="block text-sm font-medium text-foreground mb-1.5">Proyek <span className="text-red-500">*</span></label>
          <select id="id_proyek" name="id_proyek" required defaultValue={penugasan.id_proyek} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih proyek</option>
            {proyekList.map((p) => (
              <option key={p.id_proyek} value={p.id_proyek.trim()}>{p.nama_proyek}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="id_anggota" className="block text-sm font-medium text-foreground mb-1.5">Anggota <span className="text-red-500">*</span></label>
          <select id="id_anggota" name="id_anggota" required defaultValue={penugasan.id_anggota} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih anggota</option>
            {anggotaList.map((a) => (
              <option key={a.id_anggota} value={a.id_anggota.trim()}>{a.nama} ({a.email})</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="peran" className="block text-sm font-medium text-foreground mb-1.5">Peran <span className="text-red-500">*</span></label>
          <select id="peran" name="peran" required defaultValue={penugasan.peran} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih peran</option>
            {PERAN_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link href="/penugasan" className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
            <Plus size={18} /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}