# SecureBuild Frontend — F1 Implementation Notes

This covers the F1 (Frontend Lead) layout, authentication, repository management, findings table, and scan history built on top of F2's `FindingDetailDrawer` and `SbomTab` components.

All F2 files (`FindingDetailDrawer.jsx`, `SbomTab.jsx`, `src/components/*`, `src/api/findings.js`, `src/api/components.js`) were left untouched to avoid merge conflicts.

---

## What Was Built

### 1. Login & Registration (`src/features/auth/LoginPage.jsx`)
- Sign in and Create account tabs in one form with basic client-side validation (required fields, minimum 8-character password on signup).
- Saves the returned JWT in `localStorage` under `sb_token` (which `src/api/client.js` automatically sends as `Authorization: Bearer <token>`).
- On page load, `App.jsx` calls `getMe()` to restore the session if a token is already saved.

### 2. App Shell, Repositories Page & Audit Log (`src/App.jsx`, `src/features/repos/`, `src/features/audit/`)
- **Sidebar:** Navigation only — `Dashboard`, `Repositories` (with repo count), and `Audit log` (admins only) — plus the signed-in user and Sign out.
- **Repositories page (`ReposPage.jsx`):** Searchable table of all repositories with scan status, last scan time/commit, findings and components counts. `admin`/`analyst` users can add a repo via `AddRepoModal` (`https://github.com/owner/repo` validation matching `backend/src/models/Repo.js`) and remove one with an inline `Yes, remove / Cancel` confirmation (`DELETE /api/scan/:repoId`, a soft delete on the backend). `Open` jumps to the dashboard for that repo.
- **Audit log page (`AuditLogPage.jsx`):** Admin-only, paginated view of `GET /api/audit` showing time, actor, role, action, resource and details, with an action filter.
- **Dashboard top bar:** Displays the active repository name/link, last scan timestamp and commit SHA, a repository switcher, and a **Refresh** button that triggers a new scan and reloads the active tab.
- **Tabs:** `Findings`, `Ignored`, `SBOM` (`<SbomTab />`), and `History`.

### 3. Filterable Findings Table (`src/features/findings/FindingsTab.jsx`)
- Used for both the **Findings** (`status=open`) and **Ignored** (`status=ignored`) tabs.
- Displays summary cards at the top (Total + Critical/High/Medium/Low counts). Clicking a severity card toggles that severity filter.
- Supports debounced search (package name, GHSA ID, CVE ID), dropdown filters (Severity, Ecosystem, Fix status, Direct/Transitive), column sorting, pagination, and a reset button.
- Clicking any row opens F2's `<FindingDetailDrawer />`.

### 4. Scan History (`src/features/scans/ScanHistoryTab.jsx`)
- Lists past scan runs for the selected repository with status badges (`Completed`, `Failed`, `Running`, `Queued`), commit SHA, start/finish times, findings/components counts, and error messages for failed scans.

### 5. API Modules (`src/api/`)
- `src/api/auth.js`, `src/api/repos.js`, `src/api/scans.js`, and `src/api/audit.js` call the Express backend, alongside F2's `findings.js` and `components.js`.

---

## Backend Endpoints Expected (For Integration)

The frontend modules call these endpoints (under `/api`):

| Action | Method & Path | Request / Expected Response |
| :--- | :--- | :--- |
| Sign in | `POST /auth/login` | Body: `{ email, password }` -> `{ token, user }` |
| Sign up | `POST /auth/register` | Body: `{ name, email, password }` -> `{ token, user }` |
| Current user | `GET /auth/me` | `{ user }` (`role` defaults to `'analyst'` if omitted) |
| List repos | `GET /scan/fetchRepos` | `{ items: [...] }` |
| Add repo | `POST /scan/addRepo` | Body: `{ url }` -> `{ repo, scan }` |
| Trigger scan | `POST /scan/refreshRepo/:repoId` | `{ message, repo, scan }` |
| Remove repo | `DELETE /scan/:repoId` | `{ message, repo: { id, deletedAt } }` |
| Audit log (admin) | `GET /audit?page&limit` | `{ items, page, limit, total }` |
| Scan history | *(uses `repo.lastScan`)* | Only the latest scan until a history route is added |

---

## Running Locally

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173, proxies /api to the backend
npm run build   # production build check
npm test        # Vitest suite (requires Node >= 22.19.0 because of jsdom/undici)
```

Run the Express backend on port `4000` first; the Vite dev server proxies `/api` to it.
