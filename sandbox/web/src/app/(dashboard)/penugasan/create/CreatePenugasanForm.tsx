"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createPenugasan } from "@/app/(dashboard)/penugasan/actions";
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

interface CreatePenugasanFormProps {
  proyekList: Proyek[];
  anggotaList: Anggota[];
}

const PERAN_OPTIONS = ["Project Leader", "Consultant", "Analyst", "Researcher", "Other"];

export default function CreatePenugasanForm({ proyekList, anggotaList }: CreatePenugasanFormProps) {
  const [state, formAction] = useActionState(createPenugasan, { ok: true, error: "" });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/penugasan" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Penugasan
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Penugasan Baru</h1>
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
          <label htmlFor="peran" className="block text-sm font-medium text-foreground mb-1">Peran *</label>
          <select name="peran" id="peran" required className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option value="">Pilih peran</option>
            {PERAN_OPTIONS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Link href="/penugasan" className="px-4 py-2 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors">Batal</Link>
          <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">Simpan Penugasan</button>
        </div>
      </form>
    </div>
  );
}