import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { updateAnggota } from "@/app/(dashboard)/anggota/actions";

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

async function getMember(id_anggota: string): Promise<Member | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("anggota")
    .select("*, anggota_tetap ( jabatan_functional, tingkat_keahlian ), probies ( batch_probation, status_lulus )")
    .eq("id_anggota", id_anggota)
    .single();
  if (error || !data) return null;
  return data as Member;
}

interface EditAnggotaPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditAnggotaPage({ params }: EditAnggotaPageProps) {
  const { id } = await params;
  const member = await getMember(id);

  if (!member) notFound();

  const isTetap = !!member.anggota_tetap;
  const isProbies = !!member.probies;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/anggota" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors min-h-[44px]">
          <ArrowLeft size={18} /> Kembali
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Edit Anggota</h1>
          <p className="text-sm text-muted-foreground mt-2">Perbarui informasi: {member.nama}</p>
        </div>
      </div>

      <form action={(formData) => updateAnggota(id, formData)} className="space-y-5 bg-surface rounded-lg border border-border p-6">
        <div>
          <label htmlFor="nama" className="block text-sm font-medium text-foreground mb-1.5">Nama <span className="text-red-500">*</span></label>
          <input type="text" id="nama" name="nama" required defaultValue={member.nama} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">Email <span className="text-red-500">*</span></label>
          <input type="email" id="email" name="email" required defaultValue={member.email} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="no_hp" className="block text-sm font-medium text-foreground mb-1.5">No. HP</label>
          <input type="tel" id="no_hp" name="no_hp" defaultValue={member.no_hp ?? ""} placeholder="08xxxxxxxxxx" className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="tanggal_bergabung" className="block text-sm font-medium text-foreground mb-1.5">Tanggal Bergabung <span className="text-red-500">*</span></label>
          <input type="date" id="tanggal_bergabung" name="tanggal_bergabung" required defaultValue={member.tanggal_bergabung} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">Jenis Anggota <span className="text-red-500">*</span></label>
          <div className="space-y-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="jenis" value="tetap" defaultChecked={isTetap} className="text-primary-600 focus:ring-primary-500" required />
              <span className="text-foreground">Anggota Tetap</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="jenis" value="probies" defaultChecked={isProbies} className="text-primary-600 focus:ring-primary-500" />
              <span className="text-foreground">Probies</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="jenis" value="lain" defaultChecked={!isTetap && !isProbies} className="text-primary-600 focus:ring-primary-500" />
              <span className="text-foreground">Lainnya</span>
            </label>
          </div>
        </div>

        <div id="tetap-fields" className={isTetap ? "space-y-4" : "space-y-4 hidden"}>
          <div>
            <label htmlFor="jabatan_functional" className="block text-sm font-medium text-foreground mb-1.5">Jabatan Fungsional <span className="text-red-500">*</span></label>
            <input type="text" id="jabatan_functional" name="jabatan_functional" defaultValue={member.anggota_tetap?.jabatan_functional ?? ""} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
          <div>
            <label htmlFor="tingkat_keahlian" className="block text-sm font-medium text-foreground mb-1.5">Tingkat Keahlian <span className="text-red-500">*</span></label>
            <input type="text" id="tingkat_keahlian" name="tingkat_keahlian" defaultValue={member.anggota_tetap?.tingkat_keahlian ?? ""} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
        </div>

        <div id="probies-fields" className={isProbies ? "space-y-4" : "space-y-4 hidden"}>
          <div>
            <label htmlFor="batch_probation" className="block text-sm font-medium text-foreground mb-1.5">Batch Probation <span className="text-red-500">*</span></label>
            <input type="text" id="batch_probation" name="batch_probation" defaultValue={member.probies?.batch_probation ?? ""} className="w-full px-4 py-2.5 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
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
              } else if (r.value === 'probies') {
                tetapFields.classList.add('hidden');
                probiesFields.classList.remove('hidden');
              } else {
                tetapFields.classList.add('hidden');
                probiesFields.classList.add('hidden');
              }
            }));
          `
        }} />

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          <Link href="/anggota" className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
            <Plus size={18} /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}