# Fazaa — Interactive Meeting Workspace (Tatweer MEA)

A bilingual (**English / Arabic RTL**) interactive meeting agenda, requirements review, animated process flow visualizer, and live decision workspace built with **Next.js (App Router) + TypeScript + Tailwind CSS + MongoDB Atlas**.

---

## Key Capabilities

- **100% Dynamic (Add, Edit, Delete, Reorder Everything):**
  - Switch between **Meeting Mode** (clean executive UI) and **Edit Mode** (`E` shortcut) to add/edit/delete/reorder **Topics**, **Requirements**, **Workflow Steps & Actors**, **Before vs. After Comparisons**, **Overview KPIs**, **Next Actions**, and **Configurable Lists** (Sources, Types, Modules, Actors, Target Phases).
  - **Multi-Meeting Manager:** Create new blank meetings, clone previous meetings, import/export `.json`, or reset to the pre-loaded Fazaa Post-Demo seed.
- **Interactive Progressive Disclosure:**
  - Reveal each requirement step-by-step via **Complete & Continue** (or `Space`), or jump directly to any section (**Current State → Requested Change → Proposed Implementation → Impact Analysis → Business Decision**).
- **Animated Workflow & Before vs. After:**
  - Interactive Play / Pause / Step-by-Step animated arrows between actors (`Partner`, `KAM`, `Finance`, `Legal`, `Management`, `Elsa`, `UAE PASS`, `Firebase`) with inline Workflow Builder in Edit Mode.
- **Live Decision Tracking, Meeting Notes & PDF Summary:**
  - Track every item as **Approved**, **Needs Clarification**, **Deferred**, **Rejected**, or **Pending**, assign Phase & Owner, capture live notes, and export a Tatweer-branded **Meeting Summary PDF** (`Print / Save as PDF`).
- **Full Bilingual (AR / EN) with RTL Support:**
  - Instant top-bar toggle switching UI, layout direction (`rtl` / `ltr`), and seeded content.

---

## Local Development

```bash
cd fazaa-meeting-workspace
npm install
npm run dev
```

Open `http://localhost:3050`.

> **Zero-Config Local Mode:** When `MONGODB_URI` is empty, the app automatically saves all meetings and edits to `data/meetings.local.json` (plus a browser `localStorage` mirror).

---

## Connect MongoDB Atlas

1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a Database User and allow network access (`0.0.0.0/0` for Vercel/Render).
3. Copy your connection string and set environment variables (`.env.local` locally, or in Vercel / Render dashboard):

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=fazaa_meeting_workspace
```

The header status badge automatically switches to **MongoDB Atlas** when connected, and seeds the default Fazaa Post-Demo Review meeting into the `meetings` collection on first load.

---

## Deploy to Vercel (Recommended — 1 Click)

1. Push `fazaa-meeting-workspace` to GitHub / GitLab / Bitbucket.
2. Import the repository in **Vercel** (Framework Preset: **Next.js**).
3. Add Environment Variables: `MONGODB_URI` and `MONGODB_DB`.
4. Click **Deploy**.

## Deploy to Render

1. Create a new **Web Service** on **Render** pointing to this directory.
2. **Build Command:** `npm install && npm run build`
3. **Start Command:** `npm run start`
4. Add Environment Variables: `MONGODB_URI` and `MONGODB_DB`.
