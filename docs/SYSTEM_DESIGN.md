# Oppora System Design Document

[Download the submission PDF](./Oppora_System_Design.pdf)

Student Opportunity Discovery and Application Management Platform

**ABESEC Ghaziabad**  
**Preet Chauhan | CSE 22**  
Full Stack Development Team  
28 November 2026 | Version 1.0

## 1 Project Overview

Oppora gives students one place to discover career opportunities and keep track of applications. A student can search a listing, review eligibility, save it, move it through an application pipeline and check the deadline calendar without maintaining a separate spreadsheet.

The submitted version is a React single page application hosted as a Render Static Site. Its business logic runs in the browser. A bundled JSON catalogue supplies the opportunities, while browser storage retains demo profiles and personal workspace records.

| Project detail | Value |
| --- | --- |
| Institution | ABESEC Ghaziabad |
| Developed and maintained by | Preet Chauhan |
| Branch and section | CSE 22 |
| Team | Full Stack Development Team |
| Submission | Full Stack Development academic project |
| Document date and version | 28 November 2026 \| Version 1.0 |
| Deployment | https://oppora-an-opportunity-hub.onrender.com |

### Problem and design goal

Opportunity information is often spread across college notices, social posts and several websites. Students need a simple way to compare eligibility, remember deadlines and record what they have already done. Oppora brings these activities into a consistent student workspace.

### Current scope

- Discover 50 fictional opportunities across internships, scholarships, hackathons, open source, fellowships and mentorships.
- Use a public student demo account or register another local student profile.
- Save opportunities, maintain application notes and history, view deadlines and receive explainable preference matches.

This version supports student workflows. Administrator access, verified live feeds, server-side authentication and the submission of real applications are future capabilities.

## 2 System Architecture

Render delivers the compiled application over HTTPS. React Router selects the page, and the page reads shared state from the authentication and opportunity contexts. Storage belongs to the browser origin; separate browsers do not share a workspace.

```mermaid
flowchart TD
  Host["Render static hosting"] --> UI["React Router and pages"]
  Catalog["Bundled JSON catalogue"] --> Opp["OpportunityContext"]
  UI --> Auth["AuthContext"]
  UI --> Opp
  Auth -->|Active profile| Opp
  Auth --> Store["Browser storage"]
  Opp --> Store
```

*Figure 1  Runtime architecture and browser-owned state*

| Module | Responsibility |
| --- | --- |
| App and layouts | Route selection, lazy page loading, public navigation and guarded workspace layout. |
| AuthContext | Seed the demo profile, handle login and signup, manage sessions, update profiles and log out. |
| OpportunityContext | Load catalogue data, manage bookmarks and tracker records, initialize deadlines and derive dashboard totals. |
| Utility functions | Search, filtering, sorting, date arithmetic, form validation and recommendation scoring. |
| Reusable components | Opportunity cards, form controls, confirmation dialogs, badges and toast feedback. |

| Access | Routes |
| --- | --- |
| Public discovery | /, /explore, /opportunity/:id, /about |
| Public account forms | /login, /signup |
| Demo session required | /dashboard, /saved, /tracker, /calendar, /profile, /settings |
| Fallback | Unmatched routes display the branded 404 page. |

## 3 Data Model and Persistence

The data model uses JavaScript objects and arrays. The catalogue is packaged with the application; profile and workspace records are serialized as JSON in browser storage. The relationships below describe references in those records.

```mermaid
erDiagram
  STUDENT_PROFILE ||--o{ TRACKED_APPLICATION : "email namespace"
  STUDENT_PROFILE ||--o{ SAVED_ID : owns
  OPPORTUNITY ||--o{ TRACKED_APPLICATION : "oppId reference"
  OPPORTUNITY ||--o{ SAVED_ID : "ID reference"
  STUDENT_PROFILE {
    string email
    string name
    string degree
    string academicYear
  }
  TRACKED_APPLICATION {
    string id
    string oppId
    string stage
    string notes
    array history
  }
  OPPORTUNITY {
    string id
    string title
    string category
    number deadlineOffsetDays
  }
```

*Figure 2  Logical records and their references*

| Record | Important fields |
| --- | --- |
| Student profile | email, name, degree, academicYear, skills[], interests[], preferredCategories[], preferredLocation and preferredWorkMode. |
| Opportunity | id, title, organization, category, requiredSkills[], eligibleDegrees[], eligibleYears[], benefits, deadlineOffsetDays and isDemo. |
| Tracked application | id, oppId, stage, notes, createdAt and embedded history[]. Each history item contains stage, date and action. |
| Saved opportunities | An array of opportunity IDs for the active profile. It remains independent of the tracker array. |

| Storage key | Lifetime and contents |
| --- | --- |
| oppora_users | localStorage: profile objects indexed by normalized email. |
| oppora_session | sessionStorage: non-remembered session with email, name and loggedInAt. |
| oppora_remember | localStorage: remembered session with the same session fields. |
| oppora_&lt;email&gt;_saved | localStorage: the profile's saved opportunity IDs. |
| oppora_&lt;email&gt;_applications | localStorage: tracker records, notes and stage histories. |
| oppora_launch_date / oppora_deadlines | localStorage: first-visit date and generated deadline map, shared by profiles on the same browser origin. |

## 4 Login and Application Workflows

### Demonstration login

The login form checks the email and password fields before calling AuthContext. The context normalizes the email, loads or seeds the demo profile, and compares the password with the public demo password. Successful login sets the active profile and stores a session.

```mermaid
sequenceDiagram
  participant Student
  participant Form as Login form
  participant Auth as AuthContext
  participant Store as Browser storage
  Student->>Form: Enter demo credentials
  Form->>Auth: Validate fields and login
  Auth->>Store: Read or seed profile
  Auth->>Store: Save session
  Auth-->>Form: Return success and set user
  Form-->>Student: Navigate to workspace
```

*Figure 3  Login sequence without a server authentication call*

Remember me selects localStorage; otherwise the session uses sessionStorage. WorkspaceLayout redirects a visitor without an active demo session to /login and retains the requested destination. Logout removes both session entries.

### Tracker update

```mermaid
flowchart TD
  Move["Move a tracked application"] --> Stage["Replace current stage"]
  Move --> History["Append stage date and action"]
  Stage --> Save["Persist array and refresh totals"]
  History --> Save
```

*Figure 4  Updating an existing application record*

An application has exactly one current stage: Saved, Applied, Shortlisted, Selected or Rejected. Controls can move a record between these stages; the board does not enforce a one-way recruitment sequence. A move changes the stage and appends a timestamped history entry.

Adding a tracked opportunity checks for an existing oppId to prevent duplicates through the normal UI. Editing notes updates the same record. Removing a bookmark leaves a tracked application intact. Destructive controls ask for confirmation before removal or reset.

## 5 Discovery and Deadline Design

### Search and filtering

Discovery searches the title, organization, category, required skills and interests using case-insensitive text matching. Category, location, work mode, academic year, paid status and expiry filters narrow the result together. The Explore page uses URL parameters for its search and filter state.

```mermaid
flowchart TD
  Input["Catalogue and URL filters"] --> Process["Filter and sort"]
  Process --> Results{"Any results"}
  Results -->|Yes| Cards["Show cards and count"]
  Results -->|No| Empty["Show empty state and reset"]
```

*Figure 5  Catalogue processing for the discovery page*

| Sort option | Current implementation |
| --- | --- |
| Relevance | Featured records first, then nearer deadlines. |
| Nearest deadline | Ascending date-only deadline. |
| Newest | Larger deadlineOffsetDays first; this is a sample-data proxy rather than a publication timestamp. |
| Benefit amount | Higher numeric benefit amount first, where this sort is requested. |

### Stable sample deadlines

On the first visit, dateUtils stores a launch date and adds each record's deadlineOffsetDays to it. The generated YYYY-MM-DD map is reused on refresh when every catalogue ID is present. Reopening the page therefore does not keep moving the sample deadlines into the future.

Dates are parsed as local calendar dates. A deadline before today is expired; a deadline equal to today remains open and is shown as due today. The calendar builds a Monday-first month grid and displays deadlines for relevant saved or tracked opportunities.

### Request boundary

Search, bookmarking, tracker edits and calendar navigation execute locally. They do not call an application API. The browser fetches the deployed HTML, CSS and JavaScript assets from Render.

## 6 Recommendation Engine

Recommendations use explicit rules so a student can understand why an opportunity appears. Known degree or academic-year conflicts fail the eligibility gate. Expired opportunities are excluded before the recommendation list is returned.

```mermaid
flowchart TD
  Input["Profile and listing"] --> Gate{"Known eligibility conflict"}
  Gate -->|Yes| Exclude["Score zero and exclude"]
  Gate -->|No| Score["Calculate weighted score"]
  Score --> Rank["Keep positive matches and rank"]
```

*Figure 6  Eligibility check and compatibility ranking*

| Dimension | Weight | How the dimension is scored |
| --- | --- | --- |
| Skills | 40% | Matched required skills divided by required skills; comparison is case-insensitive and accepts substring matches. |
| Academic alignment | 25% | Degree and academic year each contribute half of this dimension. |
| Interests | 20% | Interest overlap contributes up to 70 points, with 30 more for a preferred category. |
| Location and mode | 15% | Matching work mode contributes 60 points and matching location 40 points; remote and missing preferences have partial fallbacks. |

Final score = round((40S + 25A + 20I + 15L) / 100), where S, A, I and L are dimension scores from 0 to 100. Eligible records with a positive score are ranked in descending order.

### Worked example

For the seeded Demo Student and opportunity opp-001, all five required skills match, degree and year align, two of the three opportunity interests match, the category is preferred, and Remote / India preferences align. The calculation is round(40 + 25 + 15.33 + 15) = 95.

The displayed 95% describes preference compatibility. It is not a prediction of selection. The explanation names matching skills, academic alignment, category interest and remote availability.

### Missing information

The current code keeps all four weights in the denominator. Missing profile fields receive zero or partial dimension scores according to the rules. A listing with no required skills receives full credit for the skills dimension; unknown degree or year information does not automatically fail eligibility.

## 7 Deployment and Quality Controls

The repository contains the complete frontend and its deployment configuration. GitHub Actions validates source changes, while Render independently builds the main branch and serves the resulting dist directory.

```mermaid
flowchart TD
  Source["GitHub main branch"] --> CI["Tests lint and build"]
  Source --> Build["Render build"]
  Build --> Host["Static assets and SPA rewrite"]
  Host --> Browser["Student browser and local workspace"]
```

*Figure 7  Source validation and static deployment*

| Deployment setting | Configured value |
| --- | --- |
| Service and source | Render Static Site \| GitHub main branch |
| Build command | npm ci && npm run build |
| Published directory | dist |
| Build runtime | Node.js 24.22.1, pinned by .node-version |
| SPA rewrite | /* to /index.html, action Rewrite |
| Runtime credentials | No application environment variables, API keys or database credentials are required. |

The SPA rewrite serves index.html when a visitor opens an internal route directly. React Router then renders the requested page. Production needs static asset hosting; the Vite development server is used during development.

### Verified build checks

| Check | Recorded result for source commit 3076fd77 |
| --- | --- |
| Existing unit tests | Passed: five tests covering the dataset, dates, filtering, recommendations and validation. |
| Lint and production build | Passed in the GitHub Actions Validate frontend run linked in the references. |
| Browser journeys and load testing | Outside the five automated tests; no throughput, uptime or Lighthouse scores are asserted. |

## 8 Security Limits and Future Growth

### Security boundary

Demo login provides a guided product experience. Profile keys and route guards do not enforce secure multi-user isolation. Anyone with access to a browser's storage can inspect or modify the local accounts and workspace. The shared public password must be used only with sample information.

The application does not store personal passwords, password hashes or server-issued security tokens. Confirmation dialogs reduce accidental deletion, while the storage helpers catch read, JSON parse and write failures. These safeguards support a demonstration workspace; secure account isolation belongs in the future server design.

| Current constraint | Effect and next design step |
| --- | --- |
| Browser-local records | No cross-device sync or central backup. Introduce a backend persistence layer for a future release. |
| Storage errors and multiple tabs | Writes may not persist when storage is blocked or full; concurrent tabs have no conflict resolution. Add visible persistence errors and synchronization. |
| Fictional opportunity catalogue | Listings and dates demonstrate the workflow. Add verified sources and an ingestion/review process before providing live opportunities. |
| Heuristic matching | Substring skill matches and missing profile data can affect compatibility. Add normalized skill aliases and more complete profile validation. |
| Small client-side dataset | Filtering is a linear scan; sorting grows roughly as N log N. Move search and pagination to a server as the catalogue grows. |

### Proposed full stack evolution

- First add server-managed authentication, authorized student accounts and a database-backed workspace.
- Then introduce an administrator role for reviewed opportunity publishing, with server-enforced permissions and audit records.
- Finally add cross-device synchronization, verified feeds and opt-in deadline notifications, backed by automated API and browser tests.

This roadmap describes future work. The submitted architecture remains the browser-based student application documented in the preceding sections.

## 9 Evaluation Access and References

### Demonstration access

| Role | Username or email | Password |
| --- | --- | --- |
| Student | student@example.com | OpporaDemo123! |
| Administrator | Not implemented | Not applicable |

Open the deployed application, choose Log in and use the student credentials, or select Continue with demo account. On the dashboard, Load Sample Data fills the workspace for demonstration. The evaluator can then save a listing, move a tracker card, edit notes and inspect its deadline.

### Technology summary

React 19, JavaScript ES6+, HTML and JSX, vanilla CSS, React Router DOM 7, Context API, Lucide React, localStorage, sessionStorage, Vite 8 and Render Static Sites. Node.js and npm support building and validation.

### Source references

1. [Repository snapshot 3076fd774ad1](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/tree/3076fd774ad1baa2dd53c2e3232556600cb2104a)
2. [Routing and lazy loading  src/App.jsx](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/App.jsx)
3. [Demonstration accounts and sessions  AuthContext.jsx](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/context/AuthContext.jsx)
4. [Workspace records and derived totals  OpportunityContext.jsx](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/context/OpportunityContext.jsx)
5. [Catalogue and opportunity schema  opportunities.json](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/data/opportunities.json)
6. [Filtering and sorting  filterUtils.js](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/utils/filterUtils.js)
7. [Calendar dates and anchored deadlines  dateUtils.js](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/utils/dateUtils.js)
8. [Compatibility rules  recommendation.js](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/src/utils/recommendation.js)
9. [Deployment configuration  render.yaml](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/blob/3076fd774ad1baa2dd53c2e3232556600cb2104a/render.yaml)
10. [Validate frontend  source commit 3076fd77](https://github.com/PREETCHAUHAN2005/Oppora---An_opportunity_hub/actions/runs/46127299201)

Source baseline: main branch, commit 3076fd774ad1baa2dd53c2e3232556600cb2104a. Document version 1.0, dated 28 November 2026.

