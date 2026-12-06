"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { createAnggota } from "@/app/(dashboard)/anggota/actions";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

const today = new Date().toISOString().split("T")[0];

export default function CreateAnggotaPage() {
  const router = useRouter();
  const [state, formAction] = useActionState(createAnggota, { ok: true, error: "" });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/anggota" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Anggota
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Anggota Baru</h1>
      </div>

      {state.error && <ErrorBanner message={state.error} onDismiss={() => {}} />}

      <form action={formAction} className="bg-surface rounded-lg border border-border p-6 space-y-4">
        <div>
          <label htmlFor="nama" className="block text-sm font-medium text-foreground mb-1">Nama *</label>
          <input type="text" name="nama" id="nama" required placeholder="Nama lengkap" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">Email *</label>
          <input type="email" name="email" id="email" required placeholder="email@domain.com" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="no_hp" className="block text-sm font-medium text-foreground mb-1">No. HP</label>
          <input type="tel" name="no_hp" id="no_hp" placeholder="08xxxxxxxxxx" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="tanggal_bergabung" className="block text-sm font-medium text-foreground mb-1">Tanggal Bergabung *</label>
          <input type="date" name="tanggal_bergabung" id="tanggal_bergabung" required max={today} defaultValue={today} className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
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
            <input type="text" name="jabatan_functional" id="jabatan_functional" placeholder="Contoh: Senior Consultant" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
          <div>
            <label htmlFor="tingkat_keahlian" className="block text-sm font-medium text-foreground mb-1">Tingkat Keahlian *</label>
            <input type="text" name="tingkat_keahlian" id="tingkat_keahlian" placeholder="Contoh: Expert" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
          </div>
        </div>

        <div id="probies-fields" className="space-y-4 hidden">
          <div>
            <label htmlFor="batch_probation" className="block text-sm font-medium text-foreground mb-1">Batch Probation *</label>
            <input type="text" name="batch_probation" id="batch_probation" placeholder="Contoh: Batch 12" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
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
      </form>
    </div>
  );
}