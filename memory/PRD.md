# RDX Car Showroom Management System — PRD

## Original Problem Statement
Create a premium AI-powered Car Showroom Vehicle Management System for a modern automobile dealership. Luxury dark theme, glassmorphism UI, blue (#2563EB) + white accents on #0F172A background, Poppins font, Lucide icons. Admin-only login. Dashboard with 6 stat cards, live camera placeholder, recent vehicles table with search/filters/actions, vehicle details modal. Analytics with daily/weekly/monthly charts and pie chart. Reports with Excel/PDF/CSV export. Settings (company, camera, DB retention, WhatsApp report time, backups). Users management (Admin/Manager/Security Guard). Data auto-deletes after 180 days. Placeholders for future ANPR, CCTV, WhatsApp reports.

## User Personas
- **Showroom Admin**: full access — dashboard, vehicle CRUD, reports, settings, user management.
- **Manager** *(seeded, cannot log in via admin portal)*: reserved for future non-admin role support.
- **Security Guard** *(seeded)*: same — reserved for future role expansion.

## Core Requirements (static)
- Auth: JWT + bcrypt, admin-only login enforced server-side (`role != "Admin"` → 403).
- Vehicle Records: `owner_name, vehicle_number, contact_number, vehicle_model, entry_time, exit_time, status(inside/exited/pending), created_at`.
- Retention: background task purges vehicles older than `settings.auto_delete_days` (default 180) once/day.
- All backend routes prefixed with `/api`; Mongo via `MONGO_URL`; frontend uses `REACT_APP_BACKEND_URL`.

## What's Been Implemented (Feb 2026)
- **Backend** (`/app/backend/server.py`)
  - JWT auth (`/api/auth/login`, `/api/auth/me`) — admin-only enforced.
  - Vehicles CRUD (`/api/vehicles`) with search + status + date filters.
  - Dashboard stats (`/api/dashboard/stats`) — 6 metrics with % change and 7-day trend arrays.
  - Analytics (`/api/analytics/overview`) — 7-day / 8-week / 6-month series + status distribution pie.
  - Settings singleton (`/api/settings`) — company, camera, retention, WhatsApp time, backup.
  - Users management (`/api/users`) — list/create/delete; passwords bcrypt-hashed and never returned.
  - Report exports (`/api/reports/export?period=&format=`) — CSV / Excel (openpyxl) / PDF (reportlab).
  - Auto-delete background task running daily.
  - Seed on startup: 1 admin + 3 non-admin users + 28 sample vehicles + default settings.
- **Frontend** (`/app/frontend/src`)
  - `pages/Login.jsx` — animated luxury login with two-column layout, remember me, forgot password toast.
  - `layouts/DashboardLayout.jsx` — glass sidebar (9 nav items), top nav with search/notifications/profile dropdown, animated page transitions, footer.
  - `pages/Dashboard.jsx` — 6 glass stat cards with sparklines (recharts), live-camera hero card with scan-line animation, recent vehicles list.
  - `pages/VehicleRecords.jsx` (shared with Entry/Exit history) — search, status filter, date range, add/edit modal, details modal with parking time.
  - `pages/LiveMonitoring.jsx` — 6 camera tiles + ANPR placeholder card.
  - `pages/Analytics.jsx` — 4 charts (daily bar, weekly line, monthly bar, distribution pie).
  - `pages/Reports.jsx` — Daily/Weekly/Monthly cards each with Excel/PDF/CSV download buttons.
  - `pages/Settings.jsx` — Company / Camera / DB retention / WhatsApp / Backup / Security sections.
  - `pages/Users.jsx` — user cards with role badges, add-user modal.
  - `lib/api.js` axios instance with token interceptor & 401 auto-logout.
  - Global styles + Poppins font + glassmorphism + animated grid/orbs background.

## Test Credentials
See `/app/memory/test_credentials.md`. Default admin: **admin / admin123**.

## Prioritized Backlog

### P1 (next up)
- Real WhatsApp Business API integration for scheduled daily summary.
- ANPR / CCTV video-stream integration (RTSP + on-frame plate detection).
- Two-factor auth for admin accounts.
- CSV import for bulk vehicle onboarding.

### P2
- Vehicle image upload (object storage) instead of static placeholder.
- Multi-camera live grid with pan/tilt controls.
- Notification center (in-app + email) driven by real events.
- Role-based dashboards for Manager / Guard (currently seeded but blocked).

### P3
- Multi-tenant support (multiple showroom branches).
- SLA-based cleanup schedules configurable per data class.
- Audit log of all admin actions.

## Next Tasks
1. Confirm WhatsApp provider (Twilio vs Meta Cloud API) and wire the scheduler.
2. Choose ANPR engine (fal.ai / custom OpenCV / third-party) and integrate camera stream ingest.
3. Enable non-admin role logins after adding fine-grained ACL middleware.
