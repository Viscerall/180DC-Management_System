export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      anggota: {
        Row: {
          id_anggota: string;
          nama: string;
          email: string;
          no_hp: string | null;
          tanggal_bergabung: string;
          auth_user_id: string | null;
        };
        Insert: {
          id_anggota?: string;
          nama: string;
          email: string;
          no_hp?: string | null;
          tanggal_bergabung: string;
          auth_user_id?: string | null;
        };
        Update: {
          id_anggota?: string;
          nama?: string;
          email?: string;
          no_hp?: string | null;
          tanggal_bergabung?: string;
          auth_user_id?: string | null;
        };
        Relationships: [
          { foreignKeyName: "anggota_tetap_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: true; referencedRelation: "anggota_tetap"; referencedColumns: ["id_anggota"] },
          { foreignKeyName: "probies_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: true; referencedRelation: "probies"; referencedColumns: ["id_anggota"] },
          { foreignKeyName: "penugasan_anggota_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: false; referencedRelation: "penugasan_anggota"; referencedColumns: ["id_anggota"] },
          { foreignKeyName: "evaluasi_kinerja_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: false; referencedRelation: "evaluasi_kinerja"; referencedColumns: ["id_anggota"] },
        ];
      };
      anggota_tetap: {
        Row: {
          id_anggota: string;
          jabatan_functional: string;
          tingkat_keahlian: string;
        };
        Insert: {
          id_anggota: string;
          jabatan_functional: string;
          tingkat_keahlian: string;
        };
        Update: {
          id_anggota?: string;
          jabatan_functional?: string;
          tingkat_keahlian?: string;
        };
        Relationships: [
          { foreignKeyName: "anggota_tetap_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: true; referencedRelation: "anggota"; referencedColumns: ["id_anggota"] },
        ];
      };
      deliverable: {
        Row: {
          id_proyek: string;
          id_deliverable: number;
          nama_tugas: string;
          tenggat_waktu: string | null;
          status_tugas: "To Do" | "In Progress" | "Completed";
        };
        Insert: {
          id_proyek: string;
          id_deliverable: number;
          nama_tugas: string;
          tenggat_waktu?: string | null;
          status_tugas: "To Do" | "In Progress" | "Completed";
        };
        Update: {
          id_proyek?: string;
          id_deliverable?: number;
          nama_tugas?: string;
          tenggat_waktu?: string | null;
          status_tugas?: "To Do" | "In Progress" | "Completed";
        };
        Relationships: [
          { foreignKeyName: "deliverable_id_proyek_fkey"; columns: ["id_proyek"]; isOneToOne: false; referencedRelation: "proyek"; referencedColumns: ["id_proyek"] },
        ];
      };
      evaluasi_kinerja: {
        Row: {
          id_evaluasi: number;
          skor_kinerja: number;
          catatan_review: string | null;
          tanggal_evaluasi: string;
          id_anggota: string;
          id_proyek: string;
        };
        Insert: {
          id_evaluasi?: number;
          skor_kinerja: number;
          catatan_review?: string | null;
          tanggal_evaluasi: string;
          id_anggota: string;
          id_proyek: string;
        };
        Update: {
          id_evaluasi?: number;
          skor_kinerja?: number;
          catatan_review?: string | null;
          tanggal_evaluasi?: string;
          id_anggota?: string;
          id_proyek?: string;
        };
        Relationships: [
          { foreignKeyName: "evaluasi_kinerja_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: false; referencedRelation: "anggota"; referencedColumns: ["id_anggota"] },
          { foreignKeyName: "evaluasi_kinerja_id_proyek_fkey"; columns: ["id_proyek"]; isOneToOne: false; referencedRelation: "proyek"; referencedColumns: ["id_proyek"] },
        ];
      };
      klien: {
        Row: {
          id_klien: string;
          nama_organisasi: string;
          jenis_organisasi: "NPO" | "Social Enterprise" | "UMKM";
          kontak_person: string | null;
          email: string | null;
          alamat: string | null;
        };
        Insert: {
          id_klien?: string;
          nama_organisasi: string;
          jenis_organisasi: "NPO" | "Social Enterprise" | "UMKM";
          kontak_person?: string | null;
          email?: string | null;
          alamat?: string | null;
        };
        Update: {
          id_klien?: string;
          nama_organisasi?: string;
          jenis_organisasi?: "NPO" | "Social Enterprise" | "UMKM";
          kontak_person?: string | null;
          email?: string | null;
          alamat?: string | null;
        };
        Relationships: [
          { foreignKeyName: "proyek_id_klien_fkey"; columns: ["id_klien"]; isOneToOne: false; referencedRelation: "proyek"; referencedColumns: ["id_klien"] },
        ];
      };
      penugasan_anggota: {
        Row: {
          id_anggota: string;
          id_proyek: string;
          peran: "Project Leader" | "Consultant";
        };
        Insert: {
          id_anggota: string;
          id_proyek: string;
          peran: "Project Leader" | "Consultant";
        };
        Update: {
          id_anggota?: string;
          id_proyek?: string;
          peran?: "Project Leader" | "Consultant";
        };
        Relationships: [
          { foreignKeyName: "penugasan_anggota_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: false; referencedRelation: "anggota"; referencedColumns: ["id_anggota"] },
          { foreignKeyName: "penugasan_anggota_id_proyek_fkey"; columns: ["id_proyek"]; isOneToOne: false; referencedRelation: "proyek"; referencedColumns: ["id_proyek"] },
        ];
      };
      probies: {
        Row: {
          id_anggota: string;
          batch_probation: string;
          status_lulus: "Y" | "N";
          id_mentor: string | null;
        };
        Insert: {
          id_anggota: string;
          batch_probation: string;
          status_lulus: "Y" | "N";
          id_mentor?: string | null;
        };
        Update: {
          id_anggota?: string;
          batch_probation?: string;
          status_lulus?: "Y" | "N";
          id_mentor?: string | null;
        };
        Relationships: [
          { foreignKeyName: "probies_id_anggota_fkey"; columns: ["id_anggota"]; isOneToOne: true; referencedRelation: "anggota"; referencedColumns: ["id_anggota"] },
          { foreignKeyName: "probies_id_mentor_fkey"; columns: ["id_mentor"]; isOneToOne: false; referencedRelation: "anggota_tetap"; referencedColumns: ["id_anggota"] },
        ];
      };
      proyek: {
        Row: {
          id_proyek: string;
          nama_proyek: string;
          tanggal_mulai: string;
          tanggal_selesai: string | null;
          status_proyek: "Proposed" | "Active" | "Under Review" | "Completed";
          id_klien: string;
        };
        Insert: {
          id_proyek?: string;
          nama_proyek: string;
          tanggal_mulai: string;
          tanggal_selesai?: string | null;
          status_proyek: "Proposed" | "Active" | "Under Review" | "Completed";
          id_klien: string;
        };
        Update: {
          id_proyek?: string;
          nama_proyek?: string;
          tanggal_mulai?: string;
          tanggal_selesai?: string | null;
          status_proyek?: "Proposed" | "Active" | "Under Review" | "Completed";
          id_klien?: string;
        };
        Relationships: [
          { foreignKeyName: "proyek_id_klien_fkey"; columns: ["id_klien"]; isOneToOne: false; referencedRelation: "klien"; referencedColumns: ["id_klien"] },
          { foreignKeyName: "deliverable_id_proyek_fkey"; columns: ["id_proyek"]; isOneToOne: false; referencedRelation: "deliverable"; referencedColumns: ["id_proyek"] },
          { foreignKeyName: "penugasan_anggota_id_proyek_fkey"; columns: ["id_proyek"]; isOneToOne: false; referencedRelation: "penugasan_anggota"; referencedColumns: ["id_proyek"] },
          { foreignKeyName: "evaluasi_kinerja_id_proyek_fkey"; columns: ["id_proyek"]; isOneToOne: false; referencedRelation: "evaluasi_kinerja"; referencedColumns: ["id_proyek"] },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_dashboard_metrics: {
        Args: Record<PropertyKey, never>;
        Returns: {
          total_anggota: number;
          total_proyek: number;
          active_proyek: number;
          total_deliverable: number;
          pending_deliverable: number;
          total_evaluasi: number;
          avg_score: number;
          recent_projects: {
            id_proyek: string;
            nama_proyek: string;
            status_proyek: string;
            tanggal_mulai: string;
            tanggal_selesai: string | null;
          }[];
          upcoming_deadlines: {
            id_deliverable: number;
            nama_tugas: string;
            tenggat_waktu: string;
            status_tugas: string;
            id_proyek: string;
          }[];
        };
      };
    };
    Enums: {
      status_proyek: "Proposed" | "Active" | "Under Review" | "Completed";
      status_tugas: "To Do" | "In Progress" | "Completed";
      jenis_organisasi: "NPO" | "Social Enterprise" | "UMKM";
      peran: "Project Leader" | "Consultant";
      status_lulus: "Y" | "N";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];

export type Anggota = Tables<"anggota">;
export type AnggotaTetap = Tables<"anggota_tetap">;
export type Deliverable = Tables<"deliverable">;
export type EvaluasiKinerja = Tables<"evaluasi_kinerja">;
export type Klien = Tables<"klien">;
export type PenugasanAnggota = Tables<"penugasan_anggota">;
export type Probie = Tables<"probies">;
export type Proyek = Tables<"proyek">;

export type AnggotaInsert = TablesInsert<"anggota">;
export type AnggotaTetapInsert = TablesInsert<"anggota_tetap">;
export type DeliverableInsert = TablesInsert<"deliverable">;
export type EvaluasiKinerjaInsert = TablesInsert<"evaluasi_kinerja">;
export type KlienInsert = TablesInsert<"klien">;
export type PenugasanAnggotaInsert = TablesInsert<"penugasan_anggota">;
export type ProbieInsert = TablesInsert<"probies">;
export type ProyekInsert = TablesInsert<"proyek">;

export type AnggotaUpdate = TablesUpdate<"anggota">;
export type AnggotaTetapUpdate = TablesUpdate<"anggota_tetap">;
export type DeliverableUpdate = TablesUpdate<"deliverable">;
export type EvaluasiKinerjaUpdate = TablesUpdate<"evaluasi_kinerja">;
export type KlienUpdate = TablesUpdate<"klien">;
export type PenugasanAnggotaUpdate = TablesUpdate<"penugasan_anggota">;
export type ProbieUpdate = TablesUpdate<"probies">;
export type ProyekUpdate = TablesUpdate<"proyek">;

export type StatusProyek = Database["public"]["Enums"]["status_proyek"];
export type StatusTugas = Database["public"]["Enums"]["status_tugas"];
export type JenisOrganisasi = Database["public"]["Enums"]["jenis_organisasi"];
export type Peran = Database["public"]["Enums"]["peran"];
export type StatusLulus = Database["public"]["Enums"]["status_lulus"];

export type DashboardMetrics = Database["public"]["Functions"]["get_dashboard_metrics"]["Returns"];