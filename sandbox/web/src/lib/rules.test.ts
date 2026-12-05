import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  proyekActive,
  validasiPenugasan,
  validasiPerubahanStatusProyek,
  validasiEvaluasi,
  validasiDeliverableProyek,
  validasiAnggota,
  validasiPeran,
  hitungProyekAktif,
  STATUS_PROYEK_URUTAN,
  STATUS_TUGAS_URUTAN,
  PERAN_URUTAN,
  BATA_PROYEK_AKTIF,
} from "./rules";

// Mock Supabase client with chainable query builder
const createMockSupabase = (overrides: Record<string, any[]> = {}) => {
  const mockData: Record<string, any[]> = {
    proyek: [],
    penugasan_anggota: [],
    anggota: [],
    ...overrides,
  };

  const from = vi.fn((table: string) => ({
    select: (_cols?: string, options?: { count?: string; head?: boolean }) => {
      let rows = [...(mockData[table] ?? [])];

      const builder: any = {
        eq(col: string, val: string) {
          rows = rows.filter((r) => String(r[col] ?? "").trim() === String(val).trim());
          return builder;
        },
        neq(col: string, val: string) {
          rows = rows.filter((r) => String(r[col] ?? "").trim() !== String(val).trim());
          return builder;
        },
        ilike(col: string, val: string) {
          const needle = val.toLowerCase().replace(/%/g, "");
          rows = rows.filter((r) => String(r[col] ?? "").toLowerCase() === needle);
          return builder;
        },
        in(col: string, vals: string[]) {
          const cleanVals = vals.map((v) => String(v).trim());
          rows = rows.filter((r) => cleanVals.includes(String(r[col] ?? "").trim()));
          return builder;
        },
        limit(n: number) {
          rows = rows.slice(0, n);
          return builder;
        },
        single() {
          const row = rows[0] ?? null;
          return Promise.resolve({
            data: row,
            error: row ? null : { code: "PGRST116", message: "Not found" },
          });
        },
        then(resolve: any, reject: any) {
          if (options?.count === "exact" && options?.head) {
            return Promise.resolve({ count: rows.length, error: null }).then(resolve, reject);
          }
          return Promise.resolve({ data: rows, count: rows.length, error: null }).then(resolve, reject);
        },
      };

      return builder;
    },
  })) as any;

  return { from } as any;
};

describe("Business Rules", () => {
  describe("proyekActive", () => {
    it("returns true for 'Active' status", () => {
      expect(proyekActive("Active")).toBe(true);
      expect(proyekActive("Active   ")).toBe(true); // char(10) padding
    });

    it("returns false for other statuses", () => {
      expect(proyekActive("Proposed")).toBe(false);
      expect(proyekActive("Under Review")).toBe(false);
      expect(proyekActive("Completed")).toBe(false);
      expect(proyekActive("")).toBe(false);
    });
  });

  describe("validasiPerubahanStatusProyek", () => {
    it("rejects backward transitions", () => {
      expect(validasiPerubahanStatusProyek("Completed", "Active")).toBe(
        "Perubahan status hanya boleh maju: Proposed > Active > Under Review > Completed"
      );
      expect(validasiPerubahanStatusProyek("Active", "Proposed")).toBeTruthy();
    });

    it("rejects same status", () => {
      expect(validasiPerubahanStatusProyek("Active", "Active")).toBeTruthy();
    });

    it("allows forward transitions", () => {
      expect(validasiPerubahanStatusProyek("Proposed", "Active")).toBeNull();
      expect(validasiPerubahanStatusProyek("Active", "Under Review")).toBeNull();
      expect(validasiPerubahanStatusProyek("Under Review", "Completed")).toBeNull();
    });

    it("rejects unknown statuses", () => {
      expect(validasiPerubahanStatusProyek("Unknown", "Active")).toBe("Status lama tidak dikenal.");
      expect(validasiPerubahanStatusProyek("Active", "Unknown")).toBe("Status baru tidak dikenal.");
    });
  });

  describe("validasiDeliverableProyek", () => {
    it("rejects non-Active projects", () => {
      expect(validasiDeliverableProyek("Proposed")).toBe(
        "Deliverable hanya dapat dibuat untuk proyek berstatus Active."
      );
      expect(validasiDeliverableProyek("Under Review")).toBeTruthy();
      expect(validasiDeliverableProyek("Completed")).toBeTruthy();
    });

    it("allows Active projects", () => {
      expect(validasiDeliverableProyek("Active")).toBeNull();
      expect(validasiDeliverableProyek("Active   ")).toBeNull(); // char(10) padding
    });
  });

  describe("validasiPeran", () => {
    it("accepts valid roles", () => {
      expect(validasiPeran("Project Leader")).toBe(true);
      expect(validasiPeran("Consultant")).toBe(true);
      expect(validasiPeran("Project Leader   ")).toBe(true); // char padding
    });

    it("rejects invalid roles", () => {
      expect(validasiPeran("Manager")).toBe(false);
      expect(validasiPeran("")).toBe(false);
    });
  });

  describe("BATA_PROYEK_AKTIF", () => {
    it("is 2", () => {
      expect(BATA_PROYEK_AKTIF).toBe(2);
    });
  });

  describe("STATUS_PROYEK_URUTAN", () => {
    it("has correct order", () => {
      expect(STATUS_PROYEK_URUTAN).toEqual([
        "Proposed",
        "Active",
        "Under Review",
        "Completed",
      ]);
    });
  });

  describe("STATUS_TUGAS_URUTAN", () => {
    it("has correct order", () => {
      expect(STATUS_TUGAS_URUTAN).toEqual(["To Do", "In Progress", "Completed"]);
    });
  });

  describe("PERAN_URUTAN", () => {
    it("has correct values", () => {
      expect(PERAN_URUTAN).toEqual(["Project Leader", "Consultant"]);
    });
  });
});

describe("validasiPenugasan (async)", () => {
  it("rejects non-existent project", async () => {
    const supabase = createMockSupabase({
      proyek: [],
    });
    const result = await validasiPenugasan(supabase, "A001", "PRJ999");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Proyek tidak ditemukan.");
  });

  it("rejects non-Active project", async () => {
    const supabase = createMockSupabase({
      proyek: [{ id_proyek: "PRJ001", status_proyek: "Proposed" }],
    });
    const result = await validasiPenugasan(supabase, "A001", "PRJ001");
    expect(result.ok).toBe(false);
    expect(result.error).toBe(
      "Penugasan hanya dapat dilakukan pada proyek berstatus Active."
    );
  });

  it("rejects duplicate assignment", async () => {
    const supabase = createMockSupabase({
      proyek: [{ id_proyek: "PRJ001", status_proyek: "Active" }],
      penugasan_anggota: [{ id_anggota: "A001", id_proyek: "PRJ001" }],
    });
    const result = await validasiPenugasan(supabase, "A001", "PRJ001");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Anggota ini sudah ditugaskan pada proyek tersebut.");
  });

  it("rejects when member has 2 active projects", async () => {
    const supabase = createMockSupabase({
      proyek: [
        { id_proyek: "PRJ001", status_proyek: "Active" },
        { id_proyek: "PRJ002", status_proyek: "Active" },
        { id_proyek: "PRJ003", status_proyek: "Active" },
      ],
      penugasan_anggota: [
        { id_anggota: "A001", id_proyek: "PRJ001" },
        { id_anggota: "A001", id_proyek: "PRJ002" },
      ],
    });
    const result = await validasiPenugasan(supabase, "A001", "PRJ003");
    expect(result.ok).toBe(false);
    expect(result.error).toContain("maksimal 2");
  });

  it("allows valid assignment", async () => {
    const supabase = createMockSupabase({
      proyek: [{ id_proyek: "PRJ001", status_proyek: "Active" }],
      penugasan_anggota: [],
    });
    const result = await validasiPenugasan(supabase, "A001", "PRJ001", "Consultant");
    expect(result.ok).toBe(true);
  });

  it("rejects invalid role", async () => {
    const supabase = createMockSupabase({
      proyek: [{ id_proyek: "PRJ001", status_proyek: "Active" }],
      penugasan_anggota: [],
    });
    const result = await validasiPenugasan(supabase, "A001", "PRJ001", "Manager");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Peran harus Project Leader atau Consultant.");
  });
});

describe("validasiEvaluasi (async)", () => {
  it("rejects score > 100", async () => {
    const supabase = createMockSupabase({});
    const result = await validasiEvaluasi(supabase, "A001", "PRJ001", 101);
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Skor kinerja harus 0-100.");
  });

  it("rejects negative score", async () => {
    const supabase = createMockSupabase({});
    const result = await validasiEvaluasi(supabase, "A001", "PRJ001", -1);
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Skor kinerja harus 0-100.");
  });

  it("rejects when member not assigned to project", async () => {
    const supabase = createMockSupabase({
      penugasan_anggota: [],
    });
    const result = await validasiEvaluasi(supabase, "A001", "PRJ001", 80);
    expect(result.ok).toBe(false);
    expect(result.error).toContain("tercantum dalam penugasan");
  });

  it("allows valid evaluation", async () => {
    const supabase = createMockSupabase({
      penugasan_anggota: [{ id_anggota: "A001", id_proyek: "PRJ001" }],
    });
    const result = await validasiEvaluasi(supabase, "A001", "PRJ001", 80);
    expect(result.ok).toBe(true);
  });
});

describe("validasiAnggota (async)", () => {
  it("rejects duplicate email", async () => {
    const supabase = createMockSupabase({
      anggota: [{ id_anggota: "A001", email: "test@example.com" }],
    });
    const result = await validasiAnggota(supabase, "test@example.com");
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Email sudah terdaftar pada anggota lain.");
  });

  it("allows own email when editing", async () => {
    const supabase = createMockSupabase({
      anggota: [{ id_anggota: "A001", email: "test@example.com" }],
    });
    const result = await validasiAnggota(supabase, "test@example.com", "A001");
    expect(result.ok).toBe(true);
  });

  it("allows new email", async () => {
    const supabase = createMockSupabase({
      anggota: [{ id_anggota: "A001", email: "existing@example.com" }],
    });
    const result = await validasiAnggota(supabase, "new@example.com");
    expect(result.ok).toBe(true);
  });

  it("is case-insensitive", async () => {
    const supabase = createMockSupabase({
      anggota: [{ id_anggota: "A001", email: "Test@Example.Com" }],
    });
    const result = await validasiAnggota(supabase, "test@example.com");
    expect(result.ok).toBe(false);
  });
});