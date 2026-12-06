"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createEvaluasi } from "@/app/(dashboard)/evaluasi/actions";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

interface Proyek {
  id_proyek: string;
  nama_proyek: string;
}

interface Anggota {
  id_anggota: string;
  nama: string;
  email: string;
}

interface CreateEvaluasiFormProps {
  proyekList: Proyek[];
  anggotaList: Anggota[];
}

const today = new Date().toISOString().split("T")[0];

export default function CreateEvaluasiForm({ proyekList, anggotaList }: CreateEvaluasiFormProps) {
  const [state, formAction] = useActionState(createEvaluasi, { ok: true, error: "" });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/evaluasi" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Evaluasi
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Evaluasi Baru</h1>
      </div>

      {state.error && <ErrorBanner message={state.error} onDismiss={() => {}} />}

      <form action={formAction} className="bg-surface rounded-lg border border-border p-6 space-y-4">
        <div>
          <label htmlFor="id_proyek" className="block text-sm font-medium text-foreground mb-1">Proyek *</label>
          <select name="id_proyek" id="id_proyek" required className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih proyek</option>
            {proyekList.map((p) => (
              <option key={p.id_proyek} value={p.id_proyek.trim()}>{p.nama_proyek}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="id_anggota" className="block text-sm font-medium text-foreground mb-1">Anggota *</label>
          <select name="id_anggota" id="id_anggota" required className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih anggota</option>
            {anggotaList.map((a) => (
              <option key={a.id_anggota} value={a.id_anggota.trim()}>{a.nama} ({a.email})</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="skor_kinerja" className="block text-sm font-medium text-foreground mb-1">Skor Kinerja (0-100) *</label>
          <input type="number" name="skor_kinerja" id="skor_kinerja" required min="0" max="100" placeholder="85" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="catatan_review" className="block text-sm font-medium text-foreground mb-1">Catatan Review</label>
          <textarea name="catatan_review" id="catatan_review" rows={3} placeholder="Catatan tambahan..." className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"></textarea>
        </div>

        <div>
          <label htmlFor="tanggal_evaluasi" className="block text-sm font-medium text-foreground mb-1">Tanggal Evaluasi *</label>
          <input type="date" name="tanggal_evaluasi" id="tanggal_evaluasi" required max={today} defaultValue={today} className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Link href="/evaluasi" className="px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">Simpan Evaluasi</button>
        </div>
      </form>
    </div>
  );
}