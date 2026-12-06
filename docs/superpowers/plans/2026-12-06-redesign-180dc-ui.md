# Redesign 180DC Management System UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign UI of 180DC Management System (Next.js 16, Tailwind v4) to match 180DC IPB 2026 brand guidelines — Lato font, green palette, gradient strip, rounded corners, icon-based navigation, stat cards with icons.

**Architecture:** Token-first approach. Define all design tokens in `globals.css` (`@theme`), remove dark mode, apply tokens across shell (sidebar, header, drawer), then dashboard. Components use `lucide-react` for icons. Login and other pages follow after checkpoint.

**Tech Stack:** Next.js 16.5.0, React 19, Tailwind CSS v4, TypeScript, `lucide-react`, `next/font/google` (Lato).

**Spec:** `REDESIGN-180DC.md` (attached in conversation)

## Global Constraints
- Only visual changes — no auth, query, schema, or Supabase data modifications
- Logo: `public/180dc-logo.png` (720×206), used whole, not cropped
- Language: Indonesian
- Single light theme (remove `dark:` variants)
- Contrast ≥ 4.5:1 for text; `primary-600` (#3f7d17) for text on light, `primary-500` (#55b441) for accents
- Touch targets ≥ 44px; visible focus states
- `npx tsc --noEmit`, `npx vitest run`, `npm run build` must pass
- No commit/push/deploy without user approval

## Review Focus
1. Mobile drawer open/close, overlay tap to close, menu item tap closes drawer
2. Desktop sidebar always visible, no hamburger button
3. Gradient strip at top of every page (6px, `linear-gradient(90deg, #55b441, #478a1a 45%, #fff)`)
4. Stat cards: 2-col mobile, 4-col desktop; large numbers, labels, lucide icons (not emoji)
5. Login card centered, logo ~220px wide, white/very-light background behind logo
6. Header: no logo, only hamburger (mobile) + page title
7. Project/deadline lists: compact rows, status badges with text indicator for overdue, not color-only
8. Tables on mobile: horizontal scroll within table only, or card list fallback

---

### Task 1: Tokens & Font (globals.css, layout.tsx)

**Files:**
- Modify: `sandbox/web/src/app/globals.css`
- Modify: `sandbox/web/src/app/layout.tsx`

**Interfaces:**
- Produces: CSS custom properties `--color-*`, `--font-sans` (Lato 300/400/700/900)

- [ ] **Step 1.1: Write failing test** — No automated test for tokens; verification is visual + build passes
- [ ] **Step 1.2: Replace globals.css @theme with brand tokens**
  - Remove `dark:` media query entirely
  - Define: `primary-50` through `primary-900`, `accent`, `background`, `surface`, `border`, `foreground`, `muted-foreground`
  - Set `--font-sans` to Lato via `next/font/google` variable
  - Keep radius 4-8px (e.g., `--radius-md: 0.5rem`, `--radius-lg: 0.625rem`)
- [ ] **Step 1.3: Update layout.tsx to load Lato font**
  - Import `Lato` from `next/font/google` with weights 300,400,700,900
  - Assign to CSS variable `--font-lato` and reference in `--font-sans`
  - Remove Geist imports
- [ ] **Step 1.4: Run typecheck & build to verify**
  - `npx tsc --noEmit` → PASS
  - `npm run build` → PASS

---

### Task 2: Shell — Sidebar, Header, Drawer

**Files:**
- Modify: `sandbox/web/src/components/Sidebar.tsx`
- Modify: `sandbox/web/src/app/(dashboard)/layout.tsx`
- Create: `sandbox/web/src/components/Header.tsx` (new)

**Interfaces:**
- Consumes: `userEmail` (string), `pathname` (from `usePathname`)
- Produces: `Sidebar` component with drawer state, `Header` component with hamburger + title

- [ ] **Step 2.1: Create Header component**
  - Mobile: hamburger button (☰) fixed top-left, opens drawer
  - Desktop: no hamburger
  - Shows active page title (from `usePathname` + route map)
  - Height 56px mobile, 64px desktop; sticky, white bg, border-bottom
- [ ] **Step 2.2: Redesign Sidebar**
  - Width 240px desktop, drawer mobile (full height, slide-in from left)
  - Logo: `<Image src="/180dc-logo.png" alt="180DC" width={180} height={auto} />` (or `<img>`)
  - Navigation: `lucide-react` icons for each item (LayoutDashboard, FolderKanban, FileText, CheckSquare, BarChart2, Users)
  - Active state: `bg-primary-100 text-primary-600` with left accent bar
  - User info + logout at bottom (logout form POST to `/api/auth/signout`)
  - Drawer: overlay `bg-black/60` tap to close, menu item tap closes
  - `lg:visible lg:translate-x-0`, mobile `invisible -translate-x-full` / `visible translate-x-0`
- [ ] **Step 2.3: Update DashboardLayout**
  - Use new `Header` + `Sidebar`
  - Content wrapper: `lg:pl-64` (desktop), full width mobile
  - Gradient strip at top of page (6px, fixed)
  - Remove duplicate title from DashboardLayout (Header shows it)
- [ ] **Step 2.4: Run typecheck, tests, build**
  - `npx tsc --noEmit` → PASS
  - `npx vitest run` → PASS (28/28)
  - `npm run build` → PASS

---

### Task 3: Dashboard Page

**Files:**
- Modify: `sandbox/web/src/app/(dashboard)/page.tsx`

**Interfaces:**
- Consumes: `getDashboardMetrics()` (unchanged), `formatDate`, status badge logic (updated to use tokens)
- Produces: Redesigned dashboard with stat cards, project list, deadline list

- [ ] **Step 3.1: Update StatCard component**
  - Replace emoji with `lucide-react` icons (Users, FolderKanban, FileText, Star)
  - Large number (`text-4xl font-bold text-foreground`), label (`text-sm text-muted-foreground`)
  - Padding 16px mobile, 24px desktop; `bg-surface`, `border`, rounded-lg
  - Grid: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4`
- [ ] **Step 3.2: Redesign project list & deadline list**
  - Card rows with padding, border, hover `bg-primary-50`
  - Status badges: `bg-primary-100 text-primary-700` (active), `bg-green-100 text-green-700` (completed), etc. — use tokens where possible
  - Overdue deadlines: add text "Terlambat" + red accent, not color-only
  - Link to project detail uses `Link` from next/link
- [ ] **Step 3.3: Empty/loading/error states**
  - Loading: skeleton placeholders (simple `animate-pulse` bg-muted)
  - Empty: centered icon + message
  - Error: inline message (existing RPC error returns zeros; report only, don't change logic)
- [ ] **Step 3.4: Gradient strip at top**
  - Fixed 6px strip: `linear-gradient(90deg, #55b441, #478a1a 45%, #fff)`
- [ ] **Step 3.5: Page title underline**
  - `h1` with `border-b-2` gradient fade: `bg-gradient-to-r from-primary-500 to-transparent`
- [ ] **Step 3.6: Run typecheck, tests, build**
  - `npx tsc --noEmit` → PASS
  - `npx vitest run` → PASS
  - `npm run build` → PASS

---

### Checkpoint (after Task 3)
- [ ] Start dev server: `npm run dev`
- [ ] Capture screenshots at 390px (mobile) and 1440px (desktop) for:
  - Dashboard (logged in)
  - Sidebar open/closed (mobile)
  - Drawer overlay
- [ ] Present to user for approval before proceeding to Task 4 (Login) and Task 5 (other pages)

---

### Task 4: Login Page (after approval)

**Files:**
- Modify: `sandbox/web/src/app/(auth)/login/page.tsx`
- Modify: `sandbox/web/src/app/(auth)/layout.tsx` (simplify further if needed)

- [ ] Logo centered, ~220px wide, white/very-light bg behind
- Card: `bg-surface`, `border`, rounded-lg, padding 24px mobile / 32px desktop
- Inputs: `bg-white`, `border`, focus `ring-2 ring-primary-500`
- Button: `bg-primary-600`, hover `bg-primary-700`, white text, 44px min height
- Error messages: `bg-red-50 text-red-700 border-red-200`
- Gradient strip at top

---

### Task 5: Other Pages — Proyek, Deliverable, Penugasan, Evaluasi, Anggota (after approval)

**Files:**
- Modify/Create: respective page.tsx files under `(dashboard)/`
- Shared components: tables → mobile card list or horizontal scroll, status badges, empty states

---

**Execution approach:** Native (I implement each task in this session). Tasks 1-3 are tightly coupled (tokens → shell → dashboard), so subagent-driven adds overhead without isolation benefit. One final review at checkpoint.