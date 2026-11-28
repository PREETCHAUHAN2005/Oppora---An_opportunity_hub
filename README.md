<p align="center">
  <img src="./public/favicon.svg" alt="Oppora Logo" width="56" height="56" />
</p>

<h1 align="center">Oppora</h1>

<p align="center">
  <strong>Student Opportunity Discovery &amp; Application Management Platform</strong><br />
  <em>Great futures begin with a discovery. — Discover. Apply. Achieve.</em>
</p>

---

## FSD Evaluation Access

**Render URL:** <!-- Add your working Render deployment URL here after deployment. -->

| Submission Detail | Value |
|---|---|
| Institution | ABESEC Ghaziabad |
| Developed & Maintained By | Preet Chauhan |
| Branch and Section | CSE 22 |
| Team | Full Stack Development Team |
| Copyright | © 2026 ABESEC Ghaziabad. All Rights Reserved. |

### User Roles and Dummy Login Credentials

| User Role | Username / Email | Password | Available Access |
|---|---|---|---|
| Student (demo) | `student@example.com` | `OpporaDemo123!` | Student dashboard, discovery, bookmarks, tracker, calendar, profile and settings |
| Admin | N/A — not implemented | N/A — not implemented | This frontend prototype has no administrator role or admin dashboard |

These public dummy credentials are defined in [AuthContext.jsx](./src/context/AuthContext.jsx). The login form uses an **email address** as the username. Locally registered student profiles use their signup email and the same public demo password, `OpporaDemo123!`; there are no additional login roles.

### Evaluator Walkthrough

1. Open the Render URL above once it has been filled in and choose **Log in**.
2. Enter the student credentials, or click **Continue with demo account** for instant access without registration.
3. On the dashboard, click **Load Sample Data** to populate the demonstration workspace.
4. Browse opportunities, save a listing, add it to the tracker, move it between stages, and inspect the deadline calendar.
5. Update the student profile to see recommendations change, then use **Log out** when finished.

All opportunities and login accounts are demonstrations. Workspace data is stored in the current browser and does not sync between devices. No real application is submitted and no personal passwords are required.

**Deployment verification:** Pending. The Render URL is intentionally blank; complete the checks in the [Render deployment roadmap](./docs/RENDER_DEPLOYMENT.md) after publishing.

---

## Overview

**Oppora** is a frontend-only React web application designed to help college students discover internships, scholarships, hackathons, open-source programs, fellowships, and mentorships while managing application progress and deadlines in one calm, structured workspace.

> **Deployment status:** Prepared for Render Static Site deployment via [`render.yaml`](./render.yaml) (not yet published to a live public URL).

---

## Problem Statement

College students regularly miss high-impact internships, scholarships, hackathons, fellowships, mentorship programs, and open-source initiatives because listings are scattered across fragmented portals, campus notices, and social channels. Even after finding opportunities, keeping track of eligibility criteria, application stages, notes, and upcoming cutoffs across spreadsheets leads to missed deadlines and disorganized submissions.

## Proposed Solution

Oppora centralizes discovery and application management into a unified static web workspace:

- **Curated Multi-Category Discovery** across 50 sample opportunities spanning 6 categories.
- **Instant Search & Multi-Facet Filtering** by keyword, category, work mode, location, academic year, compensation, and deadline status.
- **Explainable Rule-Based Recommendations** with transparent 0–100% preference compatibility scores and human-readable match explanations.
- **Interactive 5-Stage Kanban Application Tracker** with drag-and-drop, keyboard/dropdown stage transitions, personal notes, and stage history.
- **Monthly Deadline Calendar** highlighting upcoming and expired cutoffs for saved and tracked opportunities.

---

## Key Features

- **Public Discovery Catalog (`/explore`, `/opportunity/:id`)**: Real-time search across title, organization, category, skills, and interests; URL-synced filters; grid/list view toggle; pagination; and full opportunity detail views with sample data disclaimers.
- **Personalized Workspace Dashboard (`/dashboard`)**: Live metrics calculated from workspace state (`Saved`, `Applied`, `Shortlisted`, `Selected`), compatibility-scored recommendations, upcoming deadlines, application pipeline progress overview, recent activity feed, and one-click sample data loader.
- **Bookmark Queue (`/saved`)**: Persistent bookmarks with search, category filtering, deadline sorting, and one-click promotion to the application tracker.
- **Kanban Application Tracker (`/tracker`)**: Four visible active columns (`Saved`, `Applied`, `Shortlisted`, `Selected`) plus an expandable `Rejected` drawer, HTML5 drag-and-drop, accessible card stage menus, pipeline filtering, inline notes editor, stage transition history, and confirmation-guarded deletion.
- **Interactive Deadline Calendar (`/calendar`)**: Custom CSS Grid + JavaScript monthly calendar with month navigation, `Today` jump, category-colored deadline dots, selected-day detail panel, upcoming deadlines sidebar, and expired deadline handling.
- **Student Profile & Settings (`/profile`, `/settings`)**: Editable academic profile with skill/interest tag pickers and completeness meter that dynamically refreshes dashboard recommendations, plus local storage controls and confirmation-protected workspace reset.

---

## Application Screenshots

These screenshots show the original interface. The current source adds the FSD college header and developer footer attribution.

### Landing Page
![Oppora Landing Page](./docs/screenshots/landing.png)

### Split-Screen Demo Login
![Oppora Login Page](./docs/screenshots/login.png)

### Student Workspace Dashboard
![Oppora Dashboard](./docs/screenshots/dashboard.png)

### Kanban Application Tracker
![Oppora Application Tracker](./docs/screenshots/tracker.png)

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| UI Framework | React 19 (JSX, Functional Components, Hooks) | Component-based frontend architecture |
| Routing | React Router DOM v7 | Nested public & guarded workspace layouts + lazy routes |
| Language | JavaScript (ES6+) | Business logic, filtering, date math, and scoring |
| Styling | Vanilla CSS3 | Custom properties design system, Flexbox, CSS Grid, responsive media queries |
| Icons | Lucide React | Lightweight vector iconography |
| State Management | React Context API (`AuthContext`, `OpportunityContext`, `ToastProvider`) | Shared auth, bookmarks, tracker, and notification state |
| Persistence | `localStorage` & `sessionStorage` | Client-side demo profiles, sessions, bookmarks, and applications |
| Data Source | Local JSON (`src/data/opportunities.json`) | 50 structured fictional sample opportunities |
| Build Tooling | Vite 8 | Fast HMR development server and static `dist/` production bundle |

---

## Frontend Architecture

Oppora separates presentation from business logic and browser persistence:

- **Contexts (`src/context/`)**: `AuthContext` manages demonstration profiles and session storage; `OpportunityContext` manages deadlines, bookmarks, Kanban applications, stage histories, and derived statistics.
- **Pure Utilities (`src/utils/`)**: Deterministic date-only helpers (`dateUtils.js`), multi-criteria filtering/sorting (`filterUtils.js`), rule-based compatibility scoring (`recommendation.js`), and form validation (`validation.js`).
- **Route Layouts (`src/components/layout/`)**: `PublicLayout` wraps public discovery pages with `Navbar` and `Footer`; `WorkspaceLayout` guards authenticated workspace routes and renders the responsive `Sidebar`.
- **Code Splitting (`src/App.jsx`)**: Page components are lazy-loaded with `React.lazy` and `Suspense`.

### Architecture Diagram

```mermaid
flowchart TD
    User["Student Browser"] --> Router["React Router DOM (App.jsx)"]
    Router --> Public["PublicLayout (Navbar + Outlet + Footer)"]
    Router --> AuthPages["Split-Screen Auth (/login, /signup)"]
    Router --> Guard["WorkspaceLayout (Route Guard + Sidebar)"]

    Public --> Home["Home (/)"]
    Public --> Explore["Explore (/explore)"]
    Public --> Details["OpportunityDetails (/opportunity/:id)"]
    Public --> About["About (/about)"]

    Guard --> Dashboard["Dashboard (/dashboard)"]
    Guard --> Saved["Saved (/saved)"]
    Guard --> Tracker["Tracker (/tracker)"]
    Guard --> Calendar["Calendar (/calendar)"]
    Guard --> Profile["Profile (/profile)"]
    Guard --> Settings["Settings (/settings)"]

    AuthCtx["AuthContext"] --> SessionStore["sessionStorage / localStorage"]
    OppCtx["OpportunityContext"] --> LocalData["opportunities.json + localStorage"]
    OppCtx --> Utils["dateUtils / filterUtils / recommendation"]
```

### User Journey Diagram

```mermaid
flowchart LR
    Landing["Landing Page (/)"] -->|"Search / Browse"| Explore["Explore (/explore)"]
    Explore -->|"Inspect Listing"| Details["Details (/opportunity/:id)"]
    Landing -->|"Get Started / Log In"| Auth["Login or Signup"]
    Details -->|"Save / Track (requires demo session)"| Auth
    Auth -->|"Demo Session Active"| Dashboard["Dashboard (/dashboard)"]
    Dashboard -->|"Review Matches"| Profile["Profile (/profile)"]
    Dashboard -->|"Manage Shortlist"| Saved["Saved (/saved)"]
    Saved -->|"Add to Pipeline"| Tracker["Kanban Tracker (/tracker)"]
    Tracker -->|"Monitor Cutoffs"| Calendar["Deadline Calendar (/calendar)"]
```

---

## Folder Structure

```text
oppora/
├── docs/
│   └── screenshots/          # Verified application screenshots
├── public/
│   └── favicon.svg           # Brand favicon
├── src/
│   ├── components/
│   │   ├── common/           # Button, Input, Card, Badge, Modal, ConfirmDialog, EmptyState, Toast
│   │   ├── layout/           # Navbar, Footer, Sidebar, PublicLayout, WorkspaceLayout
│   │   └── opportunities/    # OpportunityCard
│   ├── context/              # AuthContext, OpportunityContext
│   ├── data/
│   │   └── opportunities.json
│   ├── hooks/                # useLocalStorage, useSessionStorage
│   ├── pages/                # Home, Explore, OpportunityDetails, Login, Signup,
│   │                         # Dashboard, Saved, Tracker, Calendar, Profile, Settings, About, NotFound
│   ├── styles/
│   │   ├── components/       # Scoped component & page CSS files
│   │   ├── global.css
│   │   └── variables.css     # Centralized design tokens
│   ├── utils/                # dateUtils, filterUtils, recommendation, validation
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── oppora.test.js        # Unit tests using Node.js native test runner
├── index.html
├── package.json
├── render.yaml               # Render Static Site + SPA rewrite configuration
└── vite.config.js
```

---

## Getting Started

### Prerequisites

- **Node.js** 24.22.1 (pinned in [`.node-version`](./.node-version) for Render and CI). The installed Vite tooling requires Node 20.19+ or 22.12+.
- **npm** (included with Node.js)

### Installation

```bash
git clone https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub.git
cd Oppora---An_opportunity_hub
npm ci
```

If you already have the repository, run `npm ci` from its root after pulling the latest changes. Use `npm install` when intentionally changing dependencies. On Windows PowerShell, `npm.cmd` can be used in place of `npm`.

### Local Development

```bash
npm run dev
```

### Production Build & Preview

```bash
npm run build
npm run preview
```

---

## Demonstration Authentication & Storage Architecture

### Demo Login Credentials

See the [evaluator access table](#fsd-evaluation-access) for every available role and the preconfigured student login. The app has a student workspace and does not implement an administrator account.

### How Demo Authentication Works

Oppora is strictly a frontend-only prototype with **no backend server, no database, and no real security boundary**.

- **Do not enter real personal passwords.** All demonstration accounts (including newly registered local profiles) validate against the documented public demonstration password `OpporaDemo123!`.
- Plaintext personal passwords and security tokens are never persisted.
- Locally stored profiles and workspace data can be inspected or modified by anyone with access to the browser's developer tools.

### `localStorage` & `sessionStorage` Architecture

| Storage Key | Storage Type | Purpose |
|---|---|---|
| `oppora_session` | `sessionStorage` | Active non-remembered demo session (cleared when browser tab closes) |
| `oppora_remember` | `localStorage` | Active remembered demo session ("Remember me" checked) |
| `oppora_users` | `localStorage` | Registered local demo profiles and profile preferences |
| `oppora_<email>_saved` | `localStorage` | Bookmarked opportunity IDs namespaced per demo profile |
| `oppora_<email>_applications` | `localStorage` | Kanban applications, notes, and stage history namespaced per demo profile |
| `oppora_launch_date` / `oppora_deadlines` | `localStorage` | Anchored sample deadlines computed relative to first launch so dates remain stable across refreshes |

---

## Rule-Based Recommendation Algorithm

Oppora calculates preference compatibility (`0–100%`) transparently in [`src/utils/recommendation.js`](./src/utils/recommendation.js) without external AI APIs:

1. **Mandatory Eligibility Gate**: Checks degree program (normalized for punctuation such as `B.E.` vs `B.E`) and academic year first. Ineligible opportunities return `0%` compatibility.
2. **Weighted Scoring Rubric**:
   - **Skills Matching (`40%`)**: Percentage of required skills matched against the student's profile skills (awards full dimension weight when an opportunity requires no prior skills).
   - **Academic Eligibility Alignment (`25%`)**: Alignment with degree program and academic year.
   - **Interest Alignment (`20%`)**: Overlap between profile interests/preferred categories and opportunity topics/category.
   - **Location & Work Mode Preference (`15%`)**: Match against preferred work mode (`Remote`, `Hybrid`, `On-site`) and preferred location.
3. **Explainability**: Displays human-readable compatibility reasons (e.g., *"Matches your JavaScript, React, Git skills"*) and explicitly notes that the score reflects **preference compatibility**, not probability of selection.

---

## Testing & Validation

### Automated Checks

Run the unit test suite (`node:test`), linter (`oxlint`), and production build:

```bash
npm test
npm run lint
npm run build
```

- **Unit Tests (`tests/oppora.test.js`)**: 5 test suites covering dataset integrity (50 listings across 6 categories + expired edge cases), `dateUtils`, `filterUtils`, `recommendation`, and `validation`.
- **Continuous Integration**: [Validate frontend](./.github/workflows/validate.yml) runs the existing tests, linter, and production build on pushes to `main` and the FSD submission branch. Inspect the latest [GitHub Actions run](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/actions) for actual results.
- **Manual Browser Verification**: Check desktop and mobile layouts, the college header/footer, demo login, navigation, tracker changes, and deep-route refreshes after deployment. Live Render checks remain pending until the URL is added.

---

## Render Deployment Instructions

Follow the complete [step-by-step Render deployment roadmap](./docs/RENDER_DEPLOYMENT.md), including evaluator checks and common fixes.

| Setting | Value |
|---|---|
| Service Type | Static Site |
| Repository | `PREETCHAUHAN2005/Oppora---An_opportunity_hub` |
| Branch | `main` |
| Root Directory | Leave blank (repository root) |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |
| Node.js | `24.22.1` via `.node-version` |
| Environment Variables | None required |
| SPA Rewrite | `/*` → `/index.html` with action **Rewrite** |

The existing [`render.yaml`](./render.yaml) applies these settings when creating a **Blueprint**. If you choose **New → Static Site** manually, add the rewrite in Render's **Redirects/Rewrites** settings yourself. A static site requires no start command.

After a successful deploy, open the assigned URL, verify the student login and deep routes, and fill in the blank **Render URL** field at the top of this README. Deployment is not yet verified.

---

## Known Limitations

- Opportunity listings are fictional sample records stored locally in `src/data/opportunities.json` rather than live external feeds.
- Demo authentication and workspace persistence exist solely inside the browser; data does not sync across devices.
- Email/push deadline reminders are not sent because there is no backend service.
- Native browser `<select>` arrows vary slightly by OS/browser styling.

## Future Full-Stack Roadmap

- REST/GraphQL backend API with PostgreSQL persistence and cross-device sync.
- Real authentication via OAuth 2.0 / OpenID Connect and server-managed sessions.
- Verified institutional & company partner submission portals with automated deadline alerts.
- Resume checklist attachments and collaborative peer-review workflows.

---

## Academic Project Context & Author

- **Academic Context:** Developed as a **Full Stack Development (FSD)** academic project submission by a **B.Tech Computer Science and Engineering (CSE)** undergraduate.
- **Institution:** ABESEC Ghaziabad.
- **Developed & Maintained By:** Preet Chauhan — CSE 22.
- **Team:** Full Stack Development Team.
- **Copyright:** © 2026 ABESEC Ghaziabad. All Rights Reserved.
