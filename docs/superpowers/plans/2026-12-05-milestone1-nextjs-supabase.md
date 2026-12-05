# Milestone 1: Next.js + Supabase Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold a Next.js App Router + TypeScript + Tailwind v4 application with Supabase Auth (invite-only), protected operational dashboard showing real-time metrics from existing PostgreSQL schema, and Vercel deployment pipeline.

**Architecture:** Next.js 15 App Router with Server Components for data fetching, Supabase SSR for auth, single RPC function for dashboard metrics, Realtime subscriptions for live refresh, Row Level Security for authorization, Postgres sequences for ID generation, Vitest + Playwright for testing, GitHub Actions → Vercel preview deploys.

**Tech Stack:** Next.js 15, React 19, TypeScript 5, Tailwind v4, Supabase JS v2, Vitest, Playwright, @supabase/ssr, zod, class-variance-authority, tailwind-merge

**Spec:** Architecture review at `ARCHITECTURE_REVIEW.md` (decisions: read-only auth, auth_user_id column, SQL bootstrap admin, realtime on proyek/deliverable/penugasan_anggota, Postgres sequences for ID format, supabase start local, Tailwind v4)

## Global Constraints

- Node 20+ (Vercel runtime)
- Next.js 15 App Router (no Pages Router)
- Supabase project already exists (production); local dev via `supabase start`
- Existing schema in `public` schema: 8 tables, 13 assignments, 15 members, 5 clients, 5 projects
- No destructive migrations; all schema changes additive with backfill scripts
- Auth model: email/password, invite-only, admin bootstrap via SQL
- RLS: authenticated read-only for Milestone 1; mutations blocked
- Realtime: `proyek`, `deliverable`, `penugasan_anggota` only
- ID format: `A001`, `PRJ001`, `KLN01` via Postgres sequences + triggers
- Dashboard data: single RPC `get_dashboard_metrics()` returning JSON
- Types: `supabase gen types` committed to repo
- Tests: Vitest (unit), Playwright (E2E auth + dashboard)
- CI: GitHub Actions → Vercel preview deploy on PR
- CSS: Tailwind v4 + `cva` + `tailwind-merge`

## Review Focus

1. **Unauthenticated access to dashboard** → must redirect to login
2. **Authenticated user without `anggota` link** → must show onboarding/blocked state
3. **RLS policy bypass via service role** → server-only code must use service role only for admin operations
4. **Realtime subscription failure** → UI must degrade gracefully (polling fallback)
5. **RPC function latency >2s** → must cache with 30s revalidate + realtime invalidation

---

### Task 1: Scaffold Next.js Project Structure

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.ts`
- Create: `apps/web/tailwind.config.ts`
- Create: `apps/web/postcss.config.mjs`
- Create: `apps/web/.env.example`
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/globals.css`
- Create: `apps/web/src/middleware.ts`
- Create: `apps/web/src/lib/supabase/server.ts`
- Create: `apps/web/src/lib/supabase/client.ts`
- Create: `apps/web/src/lib/supabase/middleware.ts`
- Create: `apps/web/src/lib/types.ts`
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/vercel.json`

**Interfaces:**
- Consumes: None (foundation)
- Produces: Next.js app scaffolding, Supabase client factories, middleware, type definitions

- [ ] **Step 1.1: Write package.json with all dependencies**
- [ ] **Step 1.2: Write tsconfig.json with strict mode and path aliases**
- [ ] **Step 1.3: Write next.config.ts with Supabase image domains and transpilePackages**
- [ ] **Step 1.4: Write tailwind.config.ts with CSS variables and content paths**
- [ ] **Step 1.5: Write postcss.config.mjs for Tailwind v4**
- [ ] **Step 1.6: Write .env.example with all required variables**
- [ ] **Step 1.7: Write root layout.tsx with providers and sidebar shell**
- [ ] **Step 1.8: Write globals.css with Tailwind v4 imports and CSS variables**
- [ ] **Step 1.9: Write middleware.ts for route protection and auth refresh**
- [ ] **Step 1.10: Write Supabase server client (createServerClient)**
- [ ] **Step 1.11: Write Supabase browser client (createBrowserClient)**
- [ ] **Step 1.12: Write Supabase middleware helper (updateSession)**
- [ ] **Step 1.13: Write type definitions (Database, Tables, enums from Supabase)**
- [ ] **Step 1.14: Write vitest.config.ts for unit tests**
- [ ] **Step 1.15: Write playwright.config.ts for E2E tests**
- [ ] **Step 1.16: Write vercel.json for build configuration**
- [ ] **Step 1.17: Install dependencies and verify build passes**
- [ ] **Step 1.18: Commit**

```bash
git add apps/web/
git commit -m "feat: scaffold Next.js 15 + TypeScript + Tailwind v4 + Supabase foundation"
```

---

### Task 2: Supabase Migrations (Schema Changes)

**Files:**
- Create: `supabase/config.toml`
- Create: `supabase/migrations/20261205000001_add_auth_user_id_to_anggota.sql`
- Create: `supabase/migrations/20261205000002_rls_policies.sql`
- Create: `supabase/migrations/20261205000003_realtime_publication.sql`
- Create: `supabase/migrations/20261205000004_business_rule_triggers.sql`
- Create: `supabase/migrations/20261205000005_id_sequences.sql`
- Create: `supabase/migrations/20261205000006_dashboard_rpc.sql`
- Create: `supabase/seed.sql`

**Interfaces:**
- Consumes: Existing schema from `deploy_supabase_render/_deploy/setup_supabase.sql`
- Produces: Migration files, RPC function, sequences, RLS policies, realtime publication

- [ ] **Step 2.1: Write config.toml with project settings**
- [ ] **Step 2.2: Write migration 01 - add auth_user_id to anggota with unique index**
- [ ] **Step 2.3: Write migration 02 - RLS policies (read-only for authenticated)**
- [ ] **Step 2.4: Write migration 03 - Realtime publication for proyek, deliverable, penugasan_anggota**
- [ ] **Step 2.5: Write migration 04 - Business rule triggers (rules 2, 5, 7)**
- [ ] **Step 2.6: Write migration 05 - Postgres sequences for A001/PRJ001/KLN01 formats**
- [ ] **Step 2.7: Write migration 06 - RPC function get_dashboard_metrics()**
- [ ] **Step 2.8: Write seed.sql with minimal dev data (optional)**
- [ ] **Step 2.9: Run migrations locally with `supabase db reset` and verify**
- [ ] **Step 2.10: Commit**

```bash
git add supabase/
git commit -m "feat: add Supabase migrations for auth binding, RLS, realtime, triggers, sequences, RPC"
```

---

### Task 3: Authentication Flow (Login, Callback, Protected Routes)

**Files:**
- Create: `apps/web/src/app/auth/login/page.tsx`
- Create: `apps/web/src/app/auth/callback/route.ts`
- Create: `apps/web/src/app/auth/invite/page.tsx` (stub)
- Create: `apps/web/src/app/(auth)/layout.tsx`
- Create: `apps/web/src/app/(dashboard)/layout.tsx`
- Create: `apps/web/src/components/auth/LoginForm.tsx`
- Create: `apps/web/tests/e2e/auth.spec.ts`

**Interfaces:**
- Consumes: Supabase clients from Task 1, middleware from Task 1
- Produces: Login page, OAuth callback handler, route groups for auth/dashboard

- [ ] **Step 3.1: Write (auth) layout with centered login card**
- [ ] **Step 3.2: Write LoginForm component with email/password + Supabase signInWithPassword**
- [ ] **Step 3.3: Write login/page.tsx using LoginForm**
- [ ] **Step 3.4: Write auth/callback/route.ts for PKCE flow**
- [ ] **Step 3.5: Write (dashboard) layout with sidebar shell (from header.php)**
- [ ] **Step 3.6: Update middleware.ts to protect (dashboard) routes**
- [ ] **Step 3.7: Write Playwright E2E test for login → dashboard flow**
- [ ] **Step 3.8: Run tests and verify**
- [ ] **Step 3.9: Commit**

```bash
git add apps/web/src/app/auth apps/web/src/app/\(dashboard\) apps/web/src/components/auth apps/web/tests/e2e/auth.spec.ts
git commit -m "feat: add authentication flow (login, callback, protected dashboard routes)"
```

---

### Task 4: Operational Dashboard (Server Component + Client Realtime)

**Files:**
- Create: `apps/web/src/app/(dashboard)/dashboard/page.tsx`
- Create: `apps/web/src/app/(dashboard)/dashboard/DashboardClient.tsx`
- Create: `apps/web/src/app/(dashboard)/dashboard/metrics.ts`
- Create: `apps/web/src/components/dashboard/StatsGrid.tsx`
- Create: `apps/web/src/components/dashboard/ProjectList.tsx`
- Create: `apps/web/src/components/dashboard/DeadlineList.tsx`
- Create: `apps/web/src/components/dashboard/QuickActions.tsx`
- Create: `apps/web/src/components/ui/Card.tsx`
- Create: `apps/web/src/components/ui/Badge.tsx`
- Create: `apps/web/src/components/ui/Button.tsx`
- Create: `apps/web/src/components/ui/Table.tsx`
- Create: `apps/web/tests/unit/metrics.test.ts`
- Create: `apps/web/tests/e2e/dashboard.spec.ts`

**Interfaces:**
- Consumes: `get_dashboard_metrics()` RPC from Task 2, Supabase server client, Realtime channels
- Produces: Protected dashboard page with stats, project list, deadlines, quick actions, realtime refresh

- [ ] **Step 4.1: Write metrics.ts with RPC call and TypeScript types**
- [ ] **Step 4.2: Write DashboardClient.tsx with Realtime subscriptions (proyek, deliverable, penugasan_anggota)**
- [ ] **Step 4.3: Write StatsGrid component (6 stat cards from dashboard counts)**
- [ ] **Step 4.4: Write ProjectList component (recent 8 projects with progress)**
- [ ] **Step 4.5: Write DeadlineList component (upcoming 6 deliverables)**
- [ ] **Step 4.6: Write QuickActions component (navigation buttons)**
- [ ] **Step 4.7: Write UI primitives (Card, Badge, Button, Table) with cva variants**
- [ ] **Step 4.8: Write dashboard/page.tsx (Server Component) fetching metrics and rendering DashboardClient**
- [ ] **Step 4.9: Write Vitest unit tests for metrics.ts and business rule functions**
- [ ] **Step 4.10: Write Playwright E2E test for dashboard rendering and realtime refresh**
- [ ] **Step 4.11: Run tests and verify**
- [ ] **Step 4.12: Commit**

```bash
git add apps/web/src/app/\(dashboard\)/dashboard apps/web/src/components/dashboard apps/web/src/components/ui apps/web/tests/
git commit -m "feat: add operational dashboard with realtime metrics"
```

---

### Task 5: Business Rules Library (Ported from PHP)

**Files:**
- Create: `apps/web/src/lib/rules.ts`
- Create: `apps/web/tests/unit/rules.test.ts`

**Interfaces:**
- Consumes: TypeScript types from Task 1, Supabase types
- Produces: Pure TypeScript functions for all 7 business rules (mirror of PHP rules.php)

- [ ] **Step 5.1: Write rules.ts with all 7 validation functions (proyekActive, validasiPenugasan, validasiPerubahanStatusProyek, validasiEvaluasi, validasiDeliverableProyek, validasiAnggota, validasiPeran)**
- [ ] **Step 5.2: Write Vitest tests for each rule (valid/invalid cases)**
- [ ] **Step 5.3: Run tests and verify**
- [ ] **Step 5.4: Commit**

```bash
git add apps/web/src/lib/rules.ts apps/web/tests/unit/rules.test.ts
git commit -m "feat: port business rules from PHP to TypeScript with unit tests"
```

---

### Task 6: CI/CD Pipeline (GitHub Actions → Vercel)

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/deploy-preview.yml`
- Modify: `apps/web/package.json` (add test:ci script)

**Interfaces:**
- Consumes: Vercel token, Supabase credentials (as secrets)
- Produces: CI pipeline running typecheck, lint, unit tests, E2E tests, Vercel preview deploy

- [ ] **Step 6.1: Write ci.yml with typecheck, lint, unit tests, build**
- [ ] **Step 6.2: Write deploy-preview.yml for Vercel preview on PR**
- [ ] **Step 6.3: Add test:ci script to package.json**
- [ ] **Step 6.4: Push to GitHub and verify Actions run**
- [ ] **Step 6.5: Commit**

```bash
git add .github/workflows/ apps/web/package.json
git commit -m "ci: add GitHub Actions CI and Vercel preview deployment"
```

---

### Task 7: Vercel Production Deploy & Verification

**Files:** None new (configuration only)

**Interfaces:**
- Consumes: Vercel project linked to GitHub repo, environment variables
- Produces: Live production URL at `https://180dc-management-system.vercel.app`

- [ ] **Step 7.1: Link Vercel project to GitHub repo `Viscerall/180DC-Management_System`**
- [ ] **Step 7.2: Configure environment variables in Vercel (SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, DATABASE_URL)**
- [ ] **Step 7.3: Trigger production deploy (push to main)**
- [ ] **Step 7.4: Verify production URL: auth flow, dashboard metrics, realtime refresh**
- [ ] **Step 7.5: Document any follow-up items**

---

## Execution Order

Tasks 1–5 are sequential (each depends on previous). Task 6 can run in parallel after Task 1. Task 7 after Task 6 passes.

Start with Task 1.