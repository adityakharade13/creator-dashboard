# Creator Studio (Cutroom) — PRD

## Original Problem Statement
Build a modern creator dashboard web app for freelance video editors and content creators with:
1. Client Management (names, project status, deadlines, payment, priority)
2. Content Planner (monthly calendar, reel ideas, scripts, upload tracking)
3. Revision Tracker (requests, completed, pending approvals, version history)
4. Asset Organizer (videos, thumbnails, brand assets, music/sfx)
5. Analytics (views, engagement, follower growth, top content)

Design: Dark modern, minimal, smooth animations, sidebar nav, mobile responsive. Inspiration: Notion + Linear + Stripe.

## User Choices (locked-in)
- Hybrid data: real CRUD for Clients/Content/Revisions, mocked Analytics, seeded Assets
- No auth (single-user)
- Designer's choice color (Tangerine #F97316 chosen)
- Top 3 sections built end-to-end first

## Architecture
- Backend: FastAPI + MongoDB (Motor async). All routes /api prefix. UUID ids, ISO datetime strings, _id excluded from responses.
- Frontend: React 19 + React Router 7 + shadcn/ui + Tailwind + Recharts + Lucide icons + Sonner.
- Theme: Manrope (display) + IBM Plex Sans (body) + IBM Plex Mono (labels). Obsidian #0A0A0A bg, Zinc surfaces, Tangerine accent.

## Data Models
- `clients`: id, name, company, project, status, priority, deadline, payment_status, amount, avatar_color, notes
- `content`: id, title, type, platform, scheduled_date, status, script, hook, notes, uploaded
- `revisions`: id, title, client_name, project, request, status, priority, file_url, versions[]

## Implemented (2026-02)
- Sidebar layout with 6 routes (Dashboard, Clients, Planner, Revisions, Assets, Analytics)
- Dashboard: KPI cards, area chart, pipeline up-next, active projects, revisions queue
- Clients: revenue stats, dense table, add/edit/delete dialog
- Content Planner: monthly calendar grid + list view, reel ideas + scripts panels, full CRUD
- Revisions: 3-column kanban, detail dialog with status moves and version history append
- Assets: 4 tabs (Videos/Thumbnails/Brand/Music) with seed data
- Analytics: 4 charts (area, line, bar, platform bars) + top content list
- Seed endpoint (idempotent) auto-runs on first dashboard load
- Backend pytest covers full CRUD + analytics + seed (11/11 pass)

## Backlog (P1)
- Drag & drop on calendar/kanban
- Search + filter on clients/content/revisions tables
- File upload for assets (use object storage integration)
- Real platform integrations (YouTube/Instagram analytics) — needs OAuth keys
- Export client invoices (Stripe link or PDF)
- Multi-workspace / team auth (Emergent Google login)

## Backlog (P2)
- AI script suggestions (Claude/GPT) for content planner
- Calendar drag-to-reschedule
- Notifications & deadline alerts
- Mobile-specific layout polish
