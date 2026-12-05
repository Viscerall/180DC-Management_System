# Architecture Review: First Milestone (Next.js + Supabase + Vercel)

**Date:** 2026-12-05  
**Status:** Review only — no implementation

---

## Executive Summary

The proposed stack (Next.js App Router, TypeScript, Supabase Auth/Realtime, Vercel) is sound. The existing schema is well-normalized for 180DC operations. However, the first-milestone scope as described **misses several critical security, architecture, and data-integrity items** that will cause rework if not resolved before building.

---

## Critical Omissions / Must-Resolve Decisions

### 1. Auth-to-Data Binding — **User must decide**

| Question | Impact |
|----------|--------|
| **How does a Supabase `auth.users` row map to `public.anggota`?** | The current schema has no `auth_user_id` column. You need a 1:1 link (or many-to-one if one auth user manages multiple `anggota` records). |
| **Is `anggota.email` the same as `auth.users.email`?** | Current data shows personal emails (Gmail, institutional). If you enforce email-as-identity, you must deduplicate/verify before enabling auth. |
| **Who provisions the first admin?** | Invite-only flow needs a bootstrap mechanism (SQL seed, CLI script, or Supabase dashboard manual step). |

**Recommendation:** Add `auth_user_id uuid unique` to `anggota` (nullable for legacy rows), backfill via a one-time script mapping email → Supabase user, then enforce NOT NULL on new inserts.

---

### 2. Row Level Security (RLS) — **Not optional**

The current PHP app has **zero authorization** — any request hits the DB with the same connection. Moving to Supabase without RLS re-exposes all data to any authenticated user.

**Minimum RLS policies needed for Milestone 1:**
```sql
-- Dashboard metrics (read-only aggregates)
CREATE POLICY "authenticated read dashboard" ON public.anggota FOR SELECT USING (auth.role() = 'authenticated');
-- ... repeat for klien, proyek, deliverable, evaluasi_kinerja, penugasan_anggota, probies, anggota_tetap

-- Mutations deferred to later milestones, but policies must exist (even if DENY ALL)
```

**Decision needed:** Does "protected dashboard" mean **read-only for all authenticated users** (simplest) or **role-based** (admin vs. consultant vs. probie)? The latter requires a `role` column on `anggota` or a separate `user_roles` table.

---

### 3. Realtime Subscriptions — **Schema/Index Gaps**

Supabase Realtime requires `REPLICA IDENTITY FULL` on tables you subscribe to, and **publication membership**.

```sql
ALTER TABLE public.proyek REPLICA IDENTITY FULL;
ALTER TABLE public.deliverable REPLICA IDENTITY FULL;
ALTER TABLE public.penugasan_anggota REPLICA IDENTITY FULL;
ALTER TABLE public.evaluasi_kinerja REPLICA IDENTITY FULL;
-- etc.

ALTER PUBLICATION supabase_realtime ADD TABLE public.proyek, public.deliverable, ...;
```

**Gotcha:** Composite PK tables (`deliverable`, `penugasan_anggota`) need `REPLICA IDENTITY FULL` — default `DEFAULT` only logs PK columns, breaking optimistic UI updates.

---

### 4. Business Logic Migration — **Not "just queries"**

The PHP `config/rules.php` encodes **7 business rules** that currently live in application code:
1. Assignment only on `Active` projects
2. Max 2 active projects per member
3. No duplicate member–project assignments
4. Role enum: `Project Leader` | `Consultant`
5. Deliverables only on `Active` projects
6. Evaluation only for assigned members, score 0–100
7. Project status transitions: `Proposed → Active → Under Review → Completed` (forward only)

**These must move to the database (CHECK constraints, triggers, or RLS policies) or be re-implemented in a shared TypeScript library.** Leaving them only in Next.js server actions creates a split-brain risk when future clients (mobile, CLI, other dashboards) bypass the logic.

**Recommendation for Milestone 1:** Encode rules 1, 3, 4, 6 as DB constraints (already mostly present). Rules 2, 5, 7 need triggers or a Postgres function + RLS policy. Do not defer all to app layer.

---

### 5. ID Generation Strategy — **Collision Risk**

Current PHP uses `nextId()` scanning `MAX(substr(id, ...))` for `A001`, `PRJ001`, `KLN01` formats. This is **not concurrency-safe**.

**Options:**
- Keep format, move to Postgres `SEQUENCE` + trigger (safe, preserves IDs)
- Switch to `uuid_generate_v4()` for new rows (cleaner, breaks UI expectations)
- Use `nanoid`/`cuid` in app layer (still needs DB unique constraint)

**Decision needed before Milestone 1:** Any `create.php` equivalent in Next.js will need a safe ID generator.

---

### 6. Supabase Connection Pooling — **Vercel ⇄ Supabase Latency**

Vercel functions (edge or Node) → Supabase pooler (session mode) adds ~50–150ms per query. Dashboard runs **7+ queries** (counts, recent projects, upcoming deadlines).

**Mitigations for Milestone 1:**
- Single RPC function `get_dashboard_metrics()` returning JSON (1 round-trip)
- Or: Next.js `cache()` with `revalidate: 30` + Realtime invalidation
- Or: Supabase `pgbouncer` transaction mode + `POSTGRES_PRISMA` style prepared statements

**Must profile** before claiming "realtime dashboard refresh" works at acceptable latency.

---

### 7. Environment / Secrets — **Zero Trust Defaults**

| Secret | Where | Rotation Plan |
|--------|-------|---------------|
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | Vercel env (public) | Rotate on team change |
| `SUPABASE_SERVICE_ROLE_KEY` | Vercel env (server-only) | **Never** in client bundle |
| `DATABASE_URL` (pooler) | Vercel env (server-only) | Supabase rotates annually |
| `NEXT_PUBLIC_SUPABASE_URL` | Client bundle (safe) | — |

**Missing from spec:** How to handle local dev (`.env.local` vs. Vercel CLI `vercel env pull`), and whether to use Supabase CLI for local stack (`supabase start`).

---

### 8. Testing Strategy — **Not Defined**

"Tests and Vercel deploy setup" is vague. Minimum viable for Milestone 1:
- **Unit:** Business rule functions (ported from `rules.php`) — Vitest
- **Integration:** Supabase client + RLS policies — `supabase-jest` or Playwright against preview deploy
- **E2E:** Auth flow (invite → login → dashboard) — Playwright
- **CI:** GitHub Actions → `vercel --token` preview deploy on PR

**No test infra exists today.** Must scaffold in Milestone 1 or it becomes technical debt.

---

### 9. TypeScript Types from Schema — **Drift Risk**

Manual types (`interface Anggota { ... }`) will diverge from SQL.

**Use:** `supabase gen types typescript --project-id > types/supabase.ts` in CI, commit generated file, import in app. Add `zod` validators for API boundaries.

---

### 10. Mobile-First Responsive — **CSS Architecture**

Current `assets/style.css` is ~400 lines, desktop-first, uses CSS custom properties. Next.js + Tailwind (assumed) or CSS Modules will need a migration plan.

**Decision:** Tailwind + `class-variance-authority` for badges/cards, or keep custom CSS via `@import` in `app/globals.css`? Affects bundle size and maintainability.

---

## Sensible Builder Calls (My Defaults If You Don't Override)

| Area | Default |
|------|---------|
| Auth model | Email + password (Supabase Auth), invite-only via admin UI (later milestone); bootstrap first admin via SQL `INSERT INTO auth.users ...` |
| RLS | Read-only for all authenticated; mutations blocked until role system exists |
| Realtime | Subscribe to `proyek`, `deliverable`, `penugasan_anggota` only (high-churn tables) |
| Business rules | Postgres triggers for rules 2, 5, 7; CHECK constraints for 1, 3, 4, 6 |
| ID gen | Postgres sequences with `LPAD` formatting, triggered on `BEFORE INSERT` |
| Dashboard data | Single RPC `get_dashboard_metrics()` → JSON, cached 30s, invalidated by Realtime |
| Types | `supabase gen types` in CI, committed |
| Tests | Vitest (unit) + Playwright (E2E auth + dashboard) in GitHub Actions |
| CSS | Tailwind v4 + `tailwind-merge` + `cva` for component variants |
| Local dev | `supabase start` + `vercel dev` (or `next dev` with `.env.local`) |

---

## Questions Only You Can Answer

1. **Role model:** Do you need `admin` / `project_leader` / `consultant` / `probie` as distinct authorization roles in Milestone 1, or is "authenticated = read-only dashboard" sufficient?
2. **Member–Auth link:** Should `anggota.email` be the sole link to `auth.users.email`, or do you want an explicit `auth_user_id` column (allows email change without breaking link)?
3. **First admin bootstrap:** SQL script run once in Supabase dashboard, or a CLI command (`npx tsx scripts/bootstrap-admin.ts`)?
4. **Realtime scope:** Which tables actually need live updates? (Dashboard shows projects, deliverables, assignments — probies/evaluations/klien likely not.)
5. **ID format preservation:** Must new records keep `A001` / `PRJ001` / `KLN01` format, or can you switch to UUIDs?
6. **Local Supabase:** Will you run `supabase start` (Docker) locally, or connect dev branch to a staging Supabase project?
7. **Tailwind vs. custom CSS:** Any existing design system or component library preference?

---

## Files to Create in Sandbox Repo (Milestone 1 Scope)

```
sandbox/
├── .env.example
├── .github/workflows/ci.yml
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   │   ├── 20261201000001_add_auth_user_id_to_anggota.sql
│   │   ├── 20261201000002_rls_policies.sql
│   │   ├── 2061201000003_realtime_publication.sql
│   │   ├── 20261201000004_business_rule_triggers.sql
│   │   └── 20261201000005_id_sequences.sql
│   └── seed.sql                 # optional: minimal dev data
├── apps/web/
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # redirect to /dashboard
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx             # protected, server component
│   │   │   │   ├── DashboardClient.tsx  # realtime subscriptions
│   │   │   │   └── metrics.ts           # RPC call + types
│   │   │   ├── auth/
│   │   │   │   ├── login/page.tsx
│   │   │   │   ├── callback/route.ts
│   │   │   │   └── invite/page.tsx      # admin-only (stub)
│   │   │   └── api/
│   │   │       └── auth/                # Supabase SSR helpers
│   │   ├── lib/
│   │   │   ├── supabase/
│   │   │   │   ├── server.ts            # createServerClient
│   │   │   │   ├── client.ts            # createBrowserClient
│   │   │   │   └── middleware.ts        # auth refresh
│   │   │   ├── rules.ts                 # ported from PHP rules.php
│   │   │   └── types.ts                 # generated + zod schemas
│   │   ├── components/
│   │   │   ├── ui/                      # Button, Card, Badge, Table
│   │   │   └── dashboard/               # StatsGrid, ProjectList, DeadlineList
│   │   └── middleware.ts                # route protection
│   ├── vitest.config.ts
│   ├── playwright.config.ts
│   └── tests/
│       ├── unit/rules.test.ts
│       └── e2e/auth-dashboard.spec.ts
└── vercel.json
```

---

## Verdict

**Proceed with Milestone 1 only after resolving items 1–4 above.** The rest are sensible defaults you can override. The schema is solid; the risk is in the auth↔data bind, RLS, realtime config, and business-rule location — all of which are cheaper to fix now than after dashboard code exists.