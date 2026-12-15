# InsightED — Project Status Audit

**Audit Date:** December 7, 2026  
**Workspace Root:** `/Users/vaishu/major project `  
**Current Project Stage:** Frontend Prototype (Next.js App Router UI with TypeScript, Mock Data, and `localStorage` Persistence; Backend, Database, and ML Services Not Yet Created)

---

## 1. Actual Tech Stack & Dependencies

### Frontend Framework, UI Libraries, Styling & State Management
- **Framework:** Next.js `^15.1.0` (App Router, `src/app/`) with React `^19.0.0` and TypeScript `^5.7.2`
- **Styling:** Tailwind CSS `^3.4.17` (`tailwind.config.ts`, `postcss.config.mjs`, `src/app/globals.css`), `clsx` `^2.1.1`, `tailwind-merge` `^3.0.0`, Google Font `Plus Jakarta Sans` via `next/font/google`
- **UI & Animation Libraries:**
  - `lucide-react` `^1.16.0` (icons across landing page, sidebar, dashboard, and module views)
  - `framer-motion` `^12.0.0` (page transitions in `template.tsx` and sliding active sidebar pill via `layoutId`)
  - `recharts` `^2.15.0` (installed in `package.json`, **not currently imported or used anywhere in `src/`** — all existing charts in `SegmentedArcGauge.tsx` and `SkillRadarView.tsx` are custom inline `<svg>` elements)
- **State Management:** React Context API + `localStorage`:
  - `src/context/DashboardUIContext.tsx`: UI state (`isSidebarExpanded`, `isProfileOpen`, `isModalOpen`, `isLightMode`, `is3DMode`, active tab derived from `usePathname()`) and `dashboardData` loaded from `getDashboardSummary()`
  - `src/context/RemindersContext.tsx`: Shared reminders store (`addReminder`, `toggleDone`, `deleteReminder`, `getByDate`, derived header stats, toast notifications) backed by `localStorage` (`insighted_reminders_v1`)
  - Component-local `useState` for interactive views (e.g. CGPA sliders, AI Copilot chat messages, resume upload metadata persisted to `localStorage` under `insighted_uploaded_resume`)

### Backend Framework, Authentication Setup & Database Configuration
- **Backend Framework:** **Not yet created.** There is no FastAPI, Express, or Next.js Route Handler (`src/app/api/`) backend in the workspace.
  - `src/lib/api/dashboard.ts` contains **stubbed client-side `fetch` wrappers** targeting `process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"` (`GET /dashboard/summary`, `/students/me`, `/academic/summary`, `/academic/header-stats`, `/attendance/split`, `/activity/weekly`, `/calendar/events`, `PATCH /calendar/events/:id/toggle`, `POST /calendar/events`, `GET /insights`, `GET /academic/subjects`), guarded by `const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false"`. Because no backend server exists, it defaults to returning mock data from `src/lib/mock/dashboard.ts`.
  - `src/lib/api/reminders.ts` implements client-side CRUD persisted to browser `localStorage` (`insighted_reminders_v1`) with comments noting future FastAPI endpoints (`/api/v1/reminders`).
- **Authentication Setup:** **Stubbed (client-side mock only).**
  - `src/lib/auth.ts` checks/sets a single boolean string in `localStorage` under key `insighted_logged_in` and defaults to `true` (pre-authenticated as `"Aarav Sharma"`) unless the user explicitly signs out via `ProfileModal`.
  - `/login` (`src/app/login/page.tsx`) and `/signup` (`src/app/signup/page.tsx`) accept any input without credential validation, password hashing, JWT/session tokens, or backend API calls, call `login()`, and redirect to `/dashboard`.
  - No role management (Student / Faculty / Admin), route middleware protection (`middleware.ts`), or SSO integration exists.
- **Database Configuration:** **Not yet created.** There is no ORM (SQLAlchemy, Prisma, Drizzle), no schema/migration files, and no SQLite/PostgreSQL/MongoDB configuration anywhere in the workspace.

### ML Models, Python Libraries, Datasets & Notebooks
- **Status:** **Not yet created / Pending.**
- Zero `.py`, `.ipynb`, `.csv`, `.pkl`, `.onnx`, `requirements.txt`, or `pyproject.toml` files exist in the workspace.
- No trained ML models or inference APIs exist. All "AI" features on the frontend are deterministic formulas or hardcoded/rule-based mocks:
  - CGPA/SGPA simulator (`AcademicIntelligenceView.tsx`): Weighted arithmetic mean of slider values.
  - ATS Resume Analyzer (`PlacementHubView.tsx`): Client-side file extension/size check with a 900ms `setTimeout` and a fixed toast score (`96/100`), plus static breakdown percentages (`96%`, `92%`, `94%`, `95%`).
  - AI Copilot (`AICopilotView.tsx`): Keyword-matched `if/else` string replies with a 700ms `setTimeout`.
  - AI Insights Sticky Notes (`StickyNotesDock.tsx`): Hardcoded static `mockInsights` array in `src/lib/mock/dashboard.ts`.

### Full Contents of `package.json`
*(Note: Neither `requirements.txt` nor `pyproject.toml` exists in the workspace.)*

```json
{
  "name": "insighted-platform",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^1.16.0",
    "clsx": "^2.1.1",
    "tailwind-merge": "^3.0.0",
    "framer-motion": "^12.0.0",
    "recharts": "^2.15.0"
  },
  "devDependencies": {
    "typescript": "^5.7.2",
    "@types/node": "^22.10.2",
    "@types/react": "^19.0.2",
    "@types/react-dom": "^19.0.2",
    "tailwindcss": "^3.4.17",
    "postcss": "^8.4.49",
    "autoprefixer": "^10.4.20"
  }
}
```

---

## 2. Folder Tree (Depth 3)

Generated via `find . -maxdepth 3 -not -path '*/node_modules*' -not -path '*/venv*' -not -path '*/.git*' -not -path '*/dist*' -not -path '*/build*' | sort`:

```text
.
./.next
./.next/app-build-manifest.json
./.next/cache
./.next/cache/.previewinfo
./.next/cache/.rscinfo
./.next/cache/next-devtools-config.json
./.next/cache/swc
./.next/cache/webpack
./.next/package.json
./.next/prerender-manifest.json
./.next/react-loadable-manifest.json
./.next/routes-manifest.json
./.next/server
./.next/server/app
./.next/server/app-paths-manifest.json
./.next/server/interception-route-rewrite-manifest.js
./.next/server/middleware-build-manifest.js
./.next/server/middleware-manifest.json
./.next/server/middleware-react-loadable-manifest.js
./.next/server/next-font-manifest.js
./.next/server/next-font-manifest.json
./.next/server/pages-manifest.json
./.next/server/server-reference-manifest.js
./.next/server/server-reference-manifest.json
./.next/server/vendor-chunks
./.next/server/webpack-runtime.js
./.next/static
./.next/static/chunks
./.next/static/css
./.next/static/development
./.next/static/media
./.next/static/webpack
./.next/trace
./.next/types
./.next/types/app
./.next/types/cache-life.d.ts
./.next/types/package.json
./.next/types/routes.d.ts
./.next/types/validator.ts
./next-env.d.ts
./next.config.mjs
./package-lock.json
./package.json
./postcss.config.mjs
./public
./public/landing
./public/landing/dashboard.png
./src
./src/app
./src/app/dashboard
./src/app/globals.css
./src/app/layout.tsx
./src/app/login
./src/app/page.tsx
./src/app/signup
./src/app/template.tsx
./src/components
./src/components/CalendarTasksCard.tsx
./src/components/CreateReminderModal.tsx
./src/components/DualWorkModelCard.tsx
./src/components/HeaderBar.tsx
./src/components/MegaNavPanel.tsx
./src/components/ProfileCard.tsx
./src/components/ProfileModal.tsx
./src/components/QuickMetricsGrid.tsx
./src/components/RouteScrollToTop.tsx
./src/components/SegmentedArcGauge.tsx
./src/components/SidebarNav.tsx
./src/components/StickyNotesDock.tsx
./src/components/SubNavHeader.tsx
./src/components/TimeTrackingCard.tsx
./src/components/ToastNotification.tsx
./src/components/landing
./src/components/views
./src/context
./src/context/DashboardUIContext.tsx
./src/context/RemindersContext.tsx
./src/data
./src/data/landingContent.ts
./src/data/mockData.ts
./src/data/navigationConfig.ts
./src/data/reminderConfig.ts
./src/lib
./src/lib/api
./src/lib/auth.ts
./src/lib/mock
./src/types
./src/types/dashboard.ts
./src/types/navigation.ts
./src/types/student.ts
./tailwind.config.ts
./tsconfig.json
./tsconfig.tsbuildinfo
```

*(Depth >3 files inside `src/app/` and `src/components/landing/`, `src/components/views/`, `src/lib/` are enumerated in Section 3 below.)*

---

## 3. Screen-by-Screen & Feature Audit (Implemented vs. Pending)

### A. Frontend Routes & Pages Built

| Route | File | Description | Data Source |
| :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Public marketing landing page (`LandingNavbar`, `HeroSection`, `ProblemStrip`, `FeaturesGrid`, `HowItWorksSection`, `AIInsightsShowcase`, `ForWhomSection`, `FinalCtaBanner`, `ComingSoonStrip`, `LandingFooter`) | Static copy in `src/data/landingContent.ts` + `useAuth()` (`localStorage`) for navbar button state |
| `/login` | `src/app/login/page.tsx` | Student login UI (email/roll no + password inputs; auto-redirects to `/dashboard` when `isLoggedIn === true`) | Mock `useAuth()` (`localStorage`), no backend verification |
| `/signup` | `src/app/signup/page.tsx` | Student registration UI (name, roll no, email, password; auto-redirects to `/dashboard` when `isLoggedIn === true`) | Mock `useAuth()` (`localStorage`), no backend persistence |
| `/dashboard` | `src/app/dashboard/page.tsx` | Student Dashboard overview (`ProfileCard`, `QuickMetricsGrid`, `SegmentedArcGauge`, `DualWorkModelCard`, `CalendarTasksCard`, `StickyNotesDock`) | Mock `src/lib/mock/dashboard.ts` (via `src/lib/api/dashboard.ts`) + `localStorage` reminders (`RemindersContext`) |
| `/dashboard/academic` | `src/app/dashboard/academic/page.tsx` | Renders `AcademicIntelligenceView` (CGPA Predictive Sandbox & Safe Bunk Matrix) | Hardcoded `initialSubjects` array & constants inside component (`priorCompletedCredits = 100`, `priorCumulativeCGPA = 8.86`) |
| `/dashboard/performance` | `src/app/dashboard/performance/page.tsx` | Renders `SkillRadarView` (6-axis SVG radar chart & target gap remediation cards) | Hardcoded `skillAxes` & static blueprint cards inside component |
| `/dashboard/career` | `src/app/dashboard/career/page.tsx` | Renders `PlacementHubView` (AI ATS Resume Analyzer, drag/drop upload, Dream Company Eligibility Matrix) | Hardcoded `companyDrives` & ATS metrics + `localStorage` (`insighted_uploaded_resume`) for uploaded filename/size/date |
| `/dashboard/knowledge` | `src/app/dashboard/knowledge/page.tsx` | Renders `KnowledgeHubView` (Curated Study Materials & Model Papers, search/filter, Active Library Book Loans) | Hardcoded `studyResources` & `bookLoans` arrays inside component; download/renew state in local component `useState` |
| `/dashboard/ai-advisor` | `src/app/dashboard/ai-advisor/page.tsx` | Renders `AICopilotView` (chat UI with prompt suggestion chips & Live Student Telemetry sidebar) | Hardcoded `initialMessages` & static telemetry cards; keyword-matched `setTimeout` mock replies |
| `/dashboard/services` | `src/app/dashboard/services/page.tsx` | Renders `ServicesView` (Fee Settlement, Hostel Allocation, Transit GPS, Leave & Out-Pass History) | Hardcoded `feeSummary`, `leaveRequests`, and static card values inside component |
| `/dashboard/campus` | `src/app/dashboard/campus/page.tsx` | Renders `CampusView` (Hackathon Spotlight, Announcements, Campus Drives, Hackathons) | Hardcoded `announcements`, `upcomingDrives`, `hackathons` arrays inside component |
| `/dashboard/settings` | `src/app/dashboard/settings/page.tsx` | Renders `SettingsView` (Target Career Role, Target CGPA, Attendance Warning Threshold slider, ERP Sync toggle) | Component-local `useState` only (does not persist to backend or `localStorage`) |
| **Faculty / Admin Dashboards** | *None* | **Not built.** Only mentioned conceptually in landing page copy (`ForWhomSection.tsx`). | N/A |

### B. Shared Layout, Components & Legacy/Unused Files

#### Active Shell & Dashboard Components
- `src/app/layout.tsx` & `src/app/template.tsx`: Root HTML/body dark canvas (`#090A0E`), Google Font setup, `RouteScrollToTop`, root Framer Motion fade transition.
- `src/app/dashboard/layout.tsx`, `src/app/dashboard/template.tsx`, `src/app/dashboard/loading.tsx`: Persistent `RemindersProvider` + `DashboardUIProvider` shell with `SidebarNav`, `HeaderBar`, `ProfileModal`, `CreateReminderModal`, `ToastNotification`, page-enter transition, and skeleton loader.
- `src/components/SidebarNav.tsx`: Fixed/sticky left icon dock linking to all 8 `/dashboard/*` routes + Settings link + Profile modal trigger + `/` home link. Uses Next.js `<Link prefetch>` and Framer Motion `layoutId="sidebarActivePill"`.
- `src/components/HeaderBar.tsx`: Breadcrumb (`INSIGHTED / DASHBOARD`), module title/subtitle, live header metrics (`Classes today`, `Assignments due`, `Days to next exam` computed from `RemindersContext` on `/dashboard`), and `"Add reminder"` trigger.
- `src/components/ProfileCard.tsx`: Renders `StudentProfile` fields and external links (LinkedIn, GitHub, LeetCode, `#resume` anchor) from mock data.
- `src/components/QuickMetricsGrid.tsx`: 6 metric tiles (`CGPA`, `Attendance %`, `Active backlogs`, `Credits earned`, `Assignments submitted`, `Weekly study hours`) from `mockAcademicSummary`.
- `src/components/SegmentedArcGauge.tsx`: Custom 26-segment SVG radial arc gauge displaying `WeeklyLearningActivity` (`78%`, `+4.5% from last week` from mock data).
- `src/components/DualWorkModelCard.tsx`: Dual bento card displaying `Attendance Split` (`THEORY` 82% / `LAB` 91% from mock data).
- `src/components/CalendarTasksCard.tsx`: Interactive monthly calendar with event indicator dots, date selection, category tags, completion toggle, and delete confirmation backed by `RemindersContext` + `localStorage`.
- `src/components/CreateReminderModal.tsx`: Dynamic category-driven form (`src/data/reminderConfig.ts`) supporting `Class`, `Assignment`, `Exam`, `Placement`, and `Event` fields with validation, native date/time inputs, and `localStorage` persistence.
- `src/components/StickyNotesDock.tsx`: 3 dismissible pastel sticky-note cards (`academic`, `career`, `attendance`) driven by `mockInsights`. (`Explore` link/footer is non-navigational static text; dismiss updates local `useState` only.)
- `src/components/ProfileModal.tsx`: Modal showing student vitals from `dashboardData` and a working mock `"Sign Out"` button (`setUserLoggedIn(false)`).
- `src/components/RouteScrollToTop.tsx`: Resets `window` and `#main-content` scroll position on `pathname` change (preserving `popstate` browser back behavior).
- `src/components/ToastNotification.tsx`: Floating lime-bordered toast triggered by `RemindersContext`.

#### Landing Page Components (`src/components/landing/`)
- `LandingNavbar.tsx`, `HeroSection.tsx`, `ProblemStrip.tsx`, `FeaturesGrid.tsx`, `HowItWorksSection.tsx`, `AIInsightsShowcase.tsx`, `ForWhomSection.tsx`, `FinalCtaBanner.tsx`, `ComingSoonStrip.tsx`, `LandingFooter.tsx` — all presentational/marketing UI driven by `src/data/landingContent.ts` and `public/landing/dashboard.png`.

#### Unwired / Legacy Files Present in Codebase
- `src/components/TimeTrackingCard.tsx`, `src/components/MegaNavPanel.tsx`, `src/components/SubNavHeader.tsx`, `src/data/mockData.ts`, and `src/types/dashboard.ts`: Legacy office/HR-era or unused navigation components and types that are **not imported or rendered** by any active route in `src/app/`.
- `src/data/navigationConfig.ts`: Defines `PRIMARY_MODULES_CONFIG` and `BOTTOM_NAV_CONFIG`, including `subPages` metadata (e.g., `gpa-tracker`, `attendance`, `faculty`, `skill-radar`, etc.). `SidebarNav.tsx` reads `PRIMARY_MODULES_CONFIG`, but individual `subPages` do not have separate routes or wired sub-page switching in most module views.

### C. Backend Routes/Endpoints & Database Models Currently Implemented
- **Implemented Backend Endpoints:** **0** (No backend server or Next.js `route.ts` API handlers exist.)
- **Implemented Database Models / Schemas:** **0** (Only frontend TypeScript interfaces exist in `src/types/student.ts`, `src/lib/api/reminders.ts`, and `src/types/navigation.ts`.)

---

### D. Gap Analysis (What Is Still Missing or Incomplete)

#### 1) Role-Based Authentication & Database
- **Missing:**
  - Real backend server (e.g. FastAPI or Next.js API routes) and database (PostgreSQL / SQLite / ORM models for Users, Students, Faculty, Admins, Courses, Attendance, Marks, Reminders, Placements).
  - Real authentication (password hashing, JWT / HTTP-only session cookies, token refresh, or institutional OAuth/SSO verification).
  - Role-Based Access Control (RBAC): Currently only a single hardcoded student (`Aarav Sharma`) is simulated via `localStorage`. There is no Faculty role, no Admin role, no Faculty Dashboard, and no Admin Dashboard.
  - Route protection: `/dashboard/*` renders even if `insighted_logged_in === "false"` (no Next.js `middleware.ts` or server-side auth guard redirects unauthenticated users to `/login`).

#### 2) Academic Performance Prediction ML Model & API
- **Missing:**
  - Any Python ML codebase, training scripts, datasets, evaluation metrics, or serialized model artifacts (e.g., scikit-learn / XGBoost / PyTorch model predicting end-semester GPA, backlog risk, or grade trajectories).
  - Inference API endpoints (e.g., `POST /api/v1/predict/cgpa`, `GET /api/v1/insights/risk`).
  - Real-time student transcript/ERP ingestion: `AcademicIntelligenceView` uses hardcoded `initialSubjects` and deterministic slider arithmetic rather than predictive ML inference on historical semester trends or attendance/internal-mark correlations.

#### 3) Skill-Gap Analysis & Career Recommendation Engine
- **Missing:**
  - Real skill extraction, GitHub/LeetCode/transcript telemetry ingestion, or job-role matching/embedding pipelines.
  - Actual PDF/DOCX text parsing and NLP/LLM ATS scoring: `PlacementHubView` currently stores only the uploaded file's `name`, `size`, and `uploadDate` in `localStorage` without reading file contents or scoring keywords against job descriptions; all ATS sub-scores and `companyDrives` eligibility statuses are static.
  - Dynamic career/project recommendations: `SkillRadarView` uses 6 hardcoded skill scores and 2 static remediation blueprint cards (whose `"Start Blueprint"` buttons have no `onClick` handlers).
  - Real LLM / RAG integration for `AICopilotView`: Currently returns 3 hardcoded `if/else` template strings without calling any LLM API or querying student database records.

#### 4) PWA / Mobile Responsiveness
- **PWA Status — Completely Missing:**
  - No `manifest.json` / `manifest.webmanifest`, no app icons (`icon-192.png`, `icon-512.png`), no Service Worker (`sw.js`), and no `next-pwa` / Serwist configuration. The app is **not** installable or offline-capable as a PWA. (Note: Prior PWA marketing claims were previously removed from the landing page and replaced with `ComingSoonStrip`.)
- **Mobile Responsiveness — Partial:**
  - **Landing page (`/`)** and **Auth pages (`/login`, `/signup`)** are responsive (hamburger drawer in `LandingNavbar.tsx`, responsive grids/padding across landing sections).
  - **Dashboard (`/dashboard/*`)** uses responsive CSS grids (`grid-cols-1 lg:grid-cols-12`, `grid-cols-2 md:grid-cols-4`), **but has notable mobile layout gaps**:
    - `SidebarNav.tsx` stays rendered as a `w-[76px]` vertical sticky sidebar stacked above `<main>` inside `flex-col md:flex-row` (`src/app/dashboard/layout.tsx`) instead of converting to a mobile bottom bar or collapsible drawer on `< md` screens.
    - Hover-only tooltips in `SidebarNav.tsx` and `StickyNotesDock.tsx` dismiss buttons (`opacity-0 group-hover:opacity-100`) are inaccessible or awkward on touch devices.
    - `AICopilotView.tsx` uses a fixed `h-[580px]` container, and `SkillRadarView.tsx` / `ServicesView.tsx` / `CampusView.tsx` contain several static/non-interactive action buttons without `onClick` handlers (e.g., `"Download Tax Receipt"`, `"Apply Out-Pass"`, `"View QR Permit"`, `"Register Kevin's Team"`, `"Start Blueprint"`).
