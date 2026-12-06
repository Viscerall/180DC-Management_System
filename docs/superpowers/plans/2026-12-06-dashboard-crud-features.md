# Dashboard CRUD Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add search/filter on all dashboard list pages, and enable edit project, add member, add deliverable on project detail page.

**Architecture:** Use Next.js Server Actions for mutations (create/update), URL search params for list page filtering, and Supabase client for all DB operations. Follow existing patterns: server components for reads, server actions for writes, revalidatePath for cache invalidation.

**Tech Stack:** Next.js 15 (App Router), Supabase (PostgreSQL), React 19, Tailwind CSS, date-fns (Indonesian locale)

**Spec:** No formal spec — this plan is the spec. Requirements derived from user request: search on 5 list pages, edit project inline/modal, add member/deliverable from detail page.

## Global Constraints

- Use design tokens: `text-foreground`, `text-muted-foreground`, `bg-surface`, `bg-muted`, `border-border`, primary gradient `#55b441`
- Status badge mapping centralized in `getStatusBadge()` per page
- Tables responsive: `hidden md:table-cell` on secondary columns
- Date formatting: `date-fns` with `id` locale, `d MMMM yyyy`
- Indonesian language for all UI copy
- No API keys/tokens in code
- Push to `main` after verification

## Review Focus

1. **Search params reset on mutation** — after create/update, URL params should preserve filters or reset cleanly
2. **Empty states with actions** — "Belum ada X" should show "Tambah X" button when applicable
3. **Overdue calculation correctness** — deliverable overdue only if `tenggat_waktu` < today AND status ≠ "Completed"
4. **Server Action revalidation** — `revalidatePath` must target correct paths for each mutation
5. **Form validation** — required fields (nama_proyek, tanggal_mulai, id_klien, etc.) validated server-side with user-friendly messages

---

### Task 1: Create Server Actions for Project CRUD

**Files:**
- Create: `sandbox/web/src/app/(dashboard)/proyek/actions.ts`
- Modify: `sandbox/web/src/app/(dashboard)/proyek/page.tsx:46-60` (wire search + create button)

**Interfaces:**
- Consumes: Supabase server client, `Project` interface from page.tsx
- Produces: `createProject(input: CreateProjectInput): Promise<{error?: string, project?: Project}>`, `updateProject(id: string, input: UpdateProjectInput): Promise<{error?: string}>`, `deleteProject(id: string): Promise<{error?: string}>`

- [ ] **Step 1: Write failing test** — N/A (Server Actions tested via integration, skip unit test)

- [ ] **Step 2: Create `actions.ts` with 3 server actions**
  - `createProject(formData: FormData)` — validates required fields, inserts into `proyek`, revalidates `/proyek`
  - `updateProject(id: string, formData: FormData)` — validates, updates `proyek`, revalidates `/proyek` and `/proyek/[id]`
  - `deleteProject(id: string)` — deletes from `proyek`, revalidates `/proyek`

- [ ] **Step 3: Add search state to proyek/page.tsx** — use `searchParams` prop, add search input above table, filter projects client-side or server-side

- [ ] **Step 4: Add create project modal/form** — `Link href="/proyek/create"` already exists; create `/proyek/create/page.tsx` with form using `createProject` action

- [ ] **Step 5: Verify TypeScript passes** — `npx tsc --noEmit`

- [ ] **Step 6: Commit**

```bash
git add sandbox/web/src/app/(dashboard)/proyek/actions.ts sandbox/web/src/app/(dashboard)/proyek/page.tsx sandbox/web/src/app/(dashboard)/proyek/create/page.tsx
git commit -m "feat(proyek): add search, create project page, and server actions"
```

---

### Task 2: Create Server Actions for Deliverable CRUD

**Files:**
- Create: `sandbox/web/src/app/(dashboard)/deliverable/actions.ts`
- Modify: `sandbox/web/src/app/(dashboard)/deliverable/page.tsx` (wire search)

**Interfaces:**
- Consumes: Supabase client, deliverable table types
- Produces: `createDeliverable(input), updateDeliverable(id, input), deleteDeliverable(id)`

- [ ] **Step 1: Create `actions.ts`** — 3 server actions for deliverable CRUD

- [ ] **Step 2: Add search to deliverable/page.tsx** — search by nama_tugas, filter by status_tugas, filter by project

- [ ] **Step 3: Create `/deliverable/create/page.tsx`** — form with project select, task name, deadline, status

- [ ] **Step 4: Verify TypeScript passes**

- [ ] **Step 5: Commit**

---

### Task 3: Create Server Actions for Penugasan Anggota CRUD

**Files:**
- Create: `sandbox/web/src/app/(dashboard)/penugasan/actions.ts`
- Modify: `sandbox/web/src/app/(dashboard)/penugasan/page.tsx` (wire search)

**Interfaces:**
- Consumes: Supabase client, penugasan_anggota table types
- Produces: `createPenugasan(input), updatePenugasan(id, input), deletePenugasan(id)`

- [ ] **Step 1: Create `actions.ts`** — 3 server actions

- [ ] **Step 2: Add search to penugasan/page.tsx** — search by anggota name, filter by peran, filter by project

- [ ] **Step 3: Create `/penugasan/create/page.tsx`** — form with project select, anggota select, peran select

- [ ] **Step 4: Verify TypeScript passes**

- [ ] **Step 5: Commit**

---

### Task 4: Create Server Actions for Evaluasi Kinerja CRUD

**Files:**
- Create: `sandbox/web/src/app/(dashboard)/evaluasi/actions.ts`
- Modify: `sandbox/web/src/app/(dashboard)/evaluasi/page.tsx` (wire search)

**Interfaces:**
- Consumes: Supabase client, evaluasi_kinerja table types
- Produces: `createEvaluasi(input), updateEvaluasi(id, input), deleteEvaluasi(id)`

- [ ] **Step 1: Create `actions.ts`** — 3 server actions

- [ ] **Step 2: Add search to evaluasi/page.tsx** — search by anggota name, filter by project, filter by score range

- [ ] **Step 3: Create `/evaluasi/create/page.tsx`** — form with project select, anggota select, score, notes, date

- [ ] **Step 4: Verify TypeScript passes**

- [ ] **Step 5: Commit**

---

### Task 5: Create Server Actions for Anggota CRUD

**Files:**
- Create: `sandbox/web/src/app/(dashboard)/anggota/actions.ts`
- Modify: `sandbox/web/src/app/(dashboard)/anggota/page.tsx` (wire search)

**Interfaces:**
- Consumes: Supabase client, anggota table types
- Produces: `createAnggota(input), updateAnggota(id, input), deleteAnggota(id)`

- [ ] **Step 1: Create `actions.ts`** — 3 server actions

- [ ] **Step 2: Add search to anggota/page.tsx** — search by nama, email, filter by status (tetap/probie)

- [ ] **Step 3: Create `/anggota/create/page.tsx`** — form with nama, email, no_hp, tanggal_bergabung

- [ ] **Step 4: Verify TypeScript passes**

- [ ] **Step 5: Commit**

---

### Task 6: Add Edit Project on Detail Page

**Files:**
- Modify: `sandbox/web/src/app/(dashboard)/proyek/[id]/page.tsx:49-138` (add edit mode, form)
- Modify: `sandbox/web/src/app/(dashboard)/proyek/actions.ts` (add updateProject if not already)

**Interfaces:**
- Consumes: `updateProject` server action, Project interface
- Produces: Inline edit mode toggled by "Edit" button, form with all project fields, save/cancel

- [ ] **Step 1: Add "Edit" button in detail page header** — next to status badge

- [ ] **Step 2: Add edit mode state** — when active, replace info cards with form fields (nama_proyek, tanggal_mulai, tanggal_selesai, status_proyek select, id_klien select)

- [ ] **Step 3: Wire form to `updateProject` action** — on submit, call action, exit edit mode on success

- [ ] **Step 4: Add client select for klien** — fetch all klien in page or action

- [ ] **Step 5: Verify TypeScript passes**

- [ ] **Step 6: Commit**

---

### Task 7: Add Member to Project from Detail Page

**Files:**
- Modify: `sandbox/web/src/app/(dashboard)/proyek/[id]/page.tsx` (add "Tambah Anggota" button + modal/form)
- Create: `sandbox/web/src/app/(dashboard)/proyek/[id]/actions.ts` (or reuse penugasan actions)

**Interfaces:**
- Consumes: `createPenugasan` server action, list of available anggota (not yet assigned to this project)
- Produces: "Tambah Anggota" button in Tim Proyek card, modal with anggota select + peran select, on submit adds to project

- [ ] **Step 1: Add "Tambah Anggota" button** in Tim Proyek section header

- [ ] **Step 2: Create modal/form** — select anggota (exclude already assigned), select peran (Project Leader / Consultant)

- [ ] **Step 3: Wire to `createPenugasan` action** — pass id_proyek from URL, id_anggota, peran

- [ ] **Step 4: On success, revalidate** — `revalidatePath(/proyek/[id])`

- [ ] **Step 5: Verify TypeScript passes**

- [ ] **Step 6: Commit**

---

### Task 8: Add Deliverable to Project from Detail Page

**Files:**
- Modify: `sandbox/web/src/app/(dashboard)/proyek/[id]/page.tsx` (add "Tambah Deliverable" button + modal/form)
- Create: `sandbox/web/src/app/(dashboard)/proyek/[id]/actions.ts` (or reuse deliverable actions)

**Interfaces:**
- Consumes: `createDeliverable` server action
- Produces: "Tambah Deliverable" button in Deliverables section header, modal with nama_tugas, tenggat_waktu, status_tugas select

- [ ] **Step 1: Add "Tambah Deliverable" button** in Deliverables section header

- [ ] **Step 2: Create modal/form** — input nama_tugas, date picker tenggat_waktu, select status_tugas (To Do / In Progress / Completed)

- [ ] **Step 3: Wire to `createDeliverable` action** — pass id_proyek from URL

- [ ] **Step 4: On success, revalidate** — `revalidatePath(/proyek/[id])`

- [ ] **Step 5: Verify TypeScript passes**

- [ ] **Step 6: Commit**

---

### Task 9: Final Verification & Push

**Files:** All modified files

- [ ] **Step 1: Run `npx tsc --noEmit`** — ensure no TypeScript errors

- [ ] **Step 2: Manual test flow** — verify each list page has search, each create page works, detail page edit/add member/add deliverable work

- [ ] **Step 3: Commit all remaining changes**

```bash
git add -A
git commit -m "feat(dashboard): complete CRUD features for all modules"
git push
```

- [ ] **Step 4: Report completion**