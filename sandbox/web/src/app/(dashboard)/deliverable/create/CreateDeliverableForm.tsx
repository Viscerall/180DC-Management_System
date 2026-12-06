"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createDeliverable } from "@/app/(dashboard)/deliverable/actions";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

interface Proyek {
  id_proyek: string;
  nama_proyek: string;
}

interface CreateDeliverableFormProps {
  proyekList: Proyek[];
}

export default function CreateDeliverableForm({ proyekList }: CreateDeliverableFormProps) {
  const [state, formAction] = useActionState(createDeliverable, { ok: true, error: "" });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/deliverable" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          ← Kembali ke Daftar Deliverable
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground pb-3" style={{ background: "linear-gradient(90deg, #55b441, transparent) no-repeat bottom left / 100% 2px" }}>Tambah Deliverable Baru</h1>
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
          <label htmlFor="nama_tugas" className="block text-sm font-medium text-foreground mb-1">Nama Tugas *</label>
          <input type="text" name="nama_tugas" id="nama_tugas" required placeholder="Contoh: Final Report" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="tenggat_waktu" className="block text-sm font-medium text-foreground mb-1">Tenggat Waktu *</label>
          <input type="date" name="tenggat_waktu" id="tenggat_waktu" required className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
        </div>

        <div>
          <label htmlFor="status_tugas" className="block text-sm font-medium text-foreground mb-1">Status *</label>
          <select name="status_tugas" id="status_tugas" required defaultValue="To Do" className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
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
      </form>
    </div>
  );
}