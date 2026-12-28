# Fazaa Meeting Workspace V2 (Tatweer MEA)

A responsive, multi-user, role-based, collaborative meeting and executive presentation workspace built for **Tatweer MEA — Fazaa Unified System** using **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **MongoDB Atlas** (with automatic local JSON fallback for offline/dev use).

---

## Key V2 Capabilities (Epics 01–10)

1. **Dynamic Meeting Agenda Builder (EPIC 01)**
   - **Master Content Library** (`master_modules`, `master_topics`, `master_requirements`) is decoupled from per-meeting agendas (`meeting_agenda_items`).
   - Hosts create independent meetings, choose specific modules/topics/requirements, add custom items, drag-and-drop reorder, assign estimated durations, and preview agendas before presenting.
   - New blank presentations use neutral defaults and can combine library content, rich story packages, or standalone custom presentation items; the seeded Fazaa demo remains only sample data.
   - **Cross-Portal Flow Catalog**: Admins can review reusable WS/PP/FU/Elsa journeys page-by-page, including the responsible role, result, handoff, route and linked live screenshot IDs, before selecting stories for a new presentation.
   - **Full FU Audit preset**: The host sidebar can generate and publish a same-day audit presentation covering every observed FU route, plus personalized Beneficial, Merchant, member and staff handoffs, while keeping approval, payment, security and deletion actions explicitly out of scope until confirmed.
   - **Exclusive audit room mode**: With `FAZAA_AUDIT_ONLY=true` (the demo default), participants see only the published Full FU audit meeting. Before the admin opens it or after the admin ends it, participant workspaces remain empty; legacy/demo meetings are not exposed.
   - **Strict Meeting-Specific Visibility**: Both UI and API (`GET /api/meetings/[id]`, `GET /api/master`) ensure participants only ever see the agenda authorized for their meeting.
   - **Meeting Lifecycle & Historical Integrity**: Supports `draft`, `scheduled`, `in_progress`, `paused`, `completed`, and `archived` statuses. Completed/archived meetings freeze into read-only historical snapshots and can be duplicated into new draft meetings.
   - **Controlled Publication Window**: A host publishes a fully saved agenda with its complete snapshots (stories, personas, workflows, screenshots, rules, and decisions) plus a start/end time. Participants see only the currently published meeting during that window; otherwise their workspace remains empty.

2. **Authentication, RBAC & Meeting Invitations (EPIC 02)**
   - Persistent user accounts (`scrypt` salted password hashing + HMAC-SHA256 signed `HttpOnly` session cookies).
   - Three roles:
     - **Administrator (`admin`)**: Full Master Library CRUD, User & Role management, all meetings.
     - **Presenter / Host (`presenter`)**: Agenda Builder, Live Presentation controls, Official Decisions, Action Items, Participant Invitations, Master Library read-only browse.
     - **Participant (`participant`)**: Scoped meeting agenda, Follow Presenter / Independent View, Contextual Notes (Personal / Shared with Host / Shared with All), Notes Hub & Exports.
   - Unique per-meeting invitation links (`/invite/[token]`) that never expose other meetings.

3. **Contextual Notes System & Centralized Notes Hub (EPIC 03 & 04)**
   - Consistent **Add Note** trigger with live badge counter beside every content element (agenda item, topic, requirement, current state, requested change, proposed implementation, impact analysis, business rules, decision questions, workflow steps, before/after items, diagrams, and official decisions).
   - Lightweight desktop side panel & responsive mobile bottom sheet (`NotesDrawer`) with explicit visibility controls (`personal`, `host_shared`, `all_participants`), categories, edit/delete confirmation, and question resolution.
   - **Centralized Notes Hub** with 6 views (`My Notes`, `All Authorized Notes`, `By Participant`, `By Topic`, `Unresolved Questions`, `Action Items`), clickable URL-based **Deep Linking** (auto-opens topic, requirement, step, highlights target element, and opens note), archived-element preservation warnings, and **Excel (`.xlsx`) + PDF** export.

4. **Live Collaborative Presentation & Animated Workflows (EPIC 05)**
   - Dedicated **Presenter Mode** (fullscreen, keyboard navigation `←/→/Space/F/Esc`, hides admin controls).
   - **Auto-Collapsing Progressive Disclosure** (Steps 1–5 collapse with a reopenable completed badge when advancing, plus optional `Expand All`).
   - **Follow Presenter vs. Independent View** with live sync (`/api/meetings/[id]/sync`), **Return to Live Presentation** button, and **unsaved-note draft protection** so participants never lose in-progress notes when the presenter advances slides.
   - **Enhanced Animated Workflows**: Play/Pause/Prev/Next/Reset controls, **parallel approval lanes**, **decision branches**, Before vs. After comparisons, and `prefers-reduced-motion` support.

5. **Requirement Traceability, Separate Discussion/Decisions & Meeting Summary (EPIC 06 & 07)**
   - Full requirement traceability: unique code, `requestedBy` (strictly `"Not Specified"` when unknown — never assumes document author is requester), multi-source references, related user stories, business rules, affected modules, dependencies, acceptance criteria, and business questions.
   - Strict separation of **Discussion Progress** (`not_started`, `in_progress`, `discussed`, `skipped`) from **Official Decision** (`pending`, `approved`, `needs_clarification`, `deferred`, `rejected`) with full **Decision Change History** and one-click conversion into **Action Items**.
   - Consolidated **Meeting Summary & Closure** page with attendees, agenda progress, categorized decisions with clickable references, participant notes by author, unresolved questions, action items, next-meeting recommendations, and PDF/Excel export.

6. **Responsive Bilingual Design & Scoped Multi-User Architecture (EPIC 08–10)**
   - Full Arabic RTL & English LTR support across `320px` to `2560px` viewports.
   - 12 normalized entities/collections (`users`, `master_modules`, `master_topics`, `master_requirements`, `meetings`, `meeting_participants`, `meeting_agenda_items`, `presentation_sessions`, `notes`, `decisions`, `action_items`, `activity_history`) with safe automatic V1 data migration (`data/meetings.local.json` → `data/v2-store.local.json` / MongoDB).
   - Dedicated scoped endpoints (`/notes`, `/decisions`, `/presentation`, `/agenda`, `/actions`, `/participants`, `/sync`) — never overwrites monolithic meeting blobs.

---

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | Optional (Recommended for Prod) | MongoDB Atlas connection string. If omitted, the app runs seamlessly with atomic local JSON persistence at `data/v2-store.local.json`. |
| `MONGODB_DB` | Optional | Target MongoDB database name (default: `fazaa_meeting_workspace`). |
| `ADMIN_EMAIL` | **Required in Production** | Administrator login email. Only Admin can edit content, agendas, and official decisions. |
| `ADMIN_PASSWORD` | **Required in Production** | Strong administrator login password; never use a demo/default password in production. |
| `ADMIN_NAME` | Optional | Display name for the Administrator account (default: `Admin`). |
| `SESSION_SECRET` | **Required in Production** | High-entropy random secret used to sign `HttpOnly` HMAC-SHA256 session cookies. |
| `NEXT_PUBLIC_APP_URL` | Optional | Public base URL (e.g. `https://your-app.vercel.app`) for invitation links. |
| `ALLOW_NAME_ONLY_GUEST` | Optional | Keep `false` in production. Set `true` only for a controlled demo where participants may enter by name. |
| `ALLOW_LOCAL_JSON_FALLBACK` | Optional | Development-only fallback switch. Production should keep this `false` and use MongoDB. |
| `NEXT_PUBLIC_SHOW_LOCAL_PORTAL_LINKS` | Optional | Keep `false` in the global deployment. Set `true` only in a local audit build where the Fazaa portals are reachable; local hosts and portal routes are hidden from the public workspace by default. |

---

## Access Model

- **Administrator (Email + Password):** Full control over Master Library, Agenda Builder, Live Presentation, Official Decisions, Action Items, and User Management. Local development falls back to the demo credentials only when `NODE_ENV` is not `production`; always set explicit strong values in `.env.local` or the deployment environment.
- **Participants:** In development/demo mode, a participant may enter by **Name Only**. In production, an invitation token is required unless `ALLOW_NAME_ONLY_GUEST=true` is explicitly enabled. The server automatically captures the exact entry **date and time** and assigns a **Visit Version (`v1`, `v2`, `v3`...)** to every note they create.

---

## Local Development

> **Windows PowerShell note:** If script execution policy blocks `npm`, use `npm.cmd` and `npx.cmd`.

```bash
npm.cmd install
npm.cmd run dev
```

The development server runs on [http://localhost:3050](http://localhost:3050).

## Refreshing the User Story Catalog

The Excel workbook is treated as source requirements/data, not as executable instructions. To replace or refresh the story catalog with another workbook that has `User Stories`, `Test Cases`, and `Rules` sheets:

```powershell
npm.cmd run catalog:build -- "C:\path\to\Fazaa_Stories.xlsx"
```

The catalog currently contains all 174 workbook User Stories, 493 Test Cases, and 80 Rules. New presentation packages remain drafts until the presenter reviews and publishes them.

## Production Build

```bash
npm.cmd run build
npm.cmd run start
```

For production, configure MongoDB, `SESSION_SECRET`, and administrator credentials. The application now fails health checks instead of silently switching to local JSON when MongoDB is unavailable. The local JSON store is intended for development and single-process demos only.

With the app running, use `npm.cmd run smoke` to check the app shell, storage health endpoint, and unauthenticated API protection. Set `APP_URL` when using a different port.
