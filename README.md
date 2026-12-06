# SukhothaiCare อสม. — Vulnerable Household Survey App

Offline-first PWA for อสม./อปพร. to survey vulnerable households in flood-risk
areas of Sukhothai and feed pins into the existing **SukhothaiCare / Flood-Guard**
platform (sukhothaicare.in.th), plus a review/approval flow for สสจ. staff.
Built responsive from the ground up: phone for field survey, tablet/iPad for
review.

> **Backend team:** the API this app needs from the existing SukhothaiCare
> backend is fully specified in [`docs/API.md`](docs/API.md) — sync endpoint,
> approval endpoints, audit log, and the public map GeoJSON feed. Nothing in
> this repo implements a server; this is a client-only PWA by design (see
> "Open items" below). A **test/reference backend** implementing that exact
> spec (Node + Express + MongoDB) lives at
> [HaNockDev/sukhothaicare-backend](https://github.com/HaNockDev/sukhothaicare-backend)
> for end-to-end testing before the real backend team picks this up — see
> `src/lib/api.ts` here and that repo's README for how to point this app at it.

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build + PWA service worker, in dist/
```

## Stack & why

| Concern | Choice | Why |
|---|---|---|
| UI | React 18 + TypeScript + Vite | Fast dev loop, one codebase for phone + tablet (no separate native build) |
| Styling | Tailwind CSS | Utility breakpoints make the mobile/tablet split explicit and reviewable (see below) |
| Offline storage | Dexie (IndexedDB) | Every write lands locally first; works with zero signal, which is the hard requirement |
| State (in-progress draft) | Zustand | Simple cross-screen store for the multi-step wizard without prop-drilling |
| Routing | react-router (HashRouter) | Hash routing avoids server-side routing config, which matters for a PWA that may be opened from a home-screen icon with no backend yet |
| Map | Leaflet + OpenStreetMap tiles | Same stack already confirmed on the live sukhothaicare.in.th map, so pins are drop-in compatible |
| Offline shell | vite-plugin-pwa | Installable app icon + service worker caching of the app shell |

If a native app (App Store / Play Store distribution, not just "Add to Home
Screen") turns out to be a hard requirement later, the screens/ and lib/
folders port to React Native with moderate rework; the data model and sync
logic do not change.

## Responsive strategy: Mobile vs Tablet/iPad

Every screen is single-source — there is no separate tablet codebase. Layout
forks on Tailwind's custom `tablet:` breakpoint (`>= 768px`, see
`tailwind.config.ts`):

- **Phone (default, no prefix):** edge-to-edge single column, exactly the
  wizard flow from the approved Design canvas — one topic per page, big
  tap targets, bottom tab bar.
- **Tablet/iPad (`tablet:` prefix, >= 768px):**
  - **Main (household list)** and **ApproveList** switch to a **master-detail**
    layout: the list stays docked in a fixed-width left column, detail renders
    in a pane on the right — the same pattern iPad Mail/Notes/Settings use,
    instead of stretching a phone list full-bleed across a 1024px screen.
  - **Wizard forms** (Step1–5, Member1–5) cap their content at a centered
    `max-w-xl` column with generous side margins, rather than stretching
    inputs edge to edge.
  - **RadioCardGroup** options lay out as a 2-column grid instead of a
    stacked list, since there's width to spare.
  - **ApproveDetail**'s per-section approve/reject cards lay out as a 2-column
    grid so a reviewer can scan more of the household at once.
  - Bottom tab bar is hidden on tablet (`tablet:hidden`) in favor of the
    side panes doing double duty as navigation.

To extend this to a new screen: wrap content in the existing `WizardShell` (it
already handles the breakpoint), or follow the `tablet:` pattern used in
`Main.tsx` / `ApproveDetail.tsx` for anything that needs its own layout.

## Screen inventory

| Screen | Route | Notes |
|---|---|---|
| Main (household list) | `/` | Master-detail on tablet; FAB starts new survey |
| Heatmap | `/heatmap` | Density map of vulnerable households (Leaflet + `leaflet.heat`); point weight = sum of each member's risk level, per "ครัวเรือน (1 หมุด) ⟶ ผู้เปราะบางหลายคน...เพื่อดูความหนาแน่น" — toggles between this device's local data and the backend's public approved-only GeoJSON feed |
| Step1 Surveyor | `/survey/surveyor` | อสม. identity |
| Step2 Pin | `/survey/pin` | Leaflet map pin + **redesigned item 13** (access type / landmark / notes, see below) |
| Step3 House type | `/survey/house-type` | |
| Step4 Go-bag | `/survey/go-bag` | |
| Member1 Info | `/survey/member/1/info` | Per-member tabs (`MemberTabs`) let a household add/switch between several vulnerable people |
| Member2 Medical | `/survey/member/2/medical` | |
| Member3 Risk | `/survey/member/3/risk` | Red/Yellow/White tiers, each with its own criteria checklist incl. "อื่น ๆ: ระบุ" |
| Member4 Evac | `/survey/member/4/evac` | |
| Member5 Mood | `/survey/member/5/mood` | Separate PDPA consent gate for mental-health data specifically |
| Step5 Photo | `/survey/photo` | Camera capture, local preview |
| Review | `/survey/review` | Per-section "แก้ไข" jump links; submit flips status to `submitted` |
| ApproveList | `/approve` | สสจ. review queue |
| ApproveDetail | `/approve/:id` | **Per-section** approve/reject (location, house, each member) — whole-household approve is disabled until every section is approved |

## Data model

Local-first in IndexedDB (`src/lib/db.ts`, schema in `src/lib/types.ts`),
shaped to match 1:1 with the agreed MongoDB backend schema so the sync payload
is a straight serialization of the local record:

- **`households`** — one document per household, with an **embedded
  `members[]` array** (not a separate collection) — per the agreed design,
  "ครัวเรือน (1 หมุด) ⟶ ผู้เปราะบางหลายคนในบ้านนั้น" — this is what lets the
  platform's density heatmap aggregate per-pin member counts without a join.
  Each household carries a client-generated `householdUuid` (collision-proof
  across disconnected offline devices) and a `displayCode` the server assigns
  only after sync.
- **`auditLog`** — a separate append-only collection so "การสำรวจ/แก้ไขล่าสุด"
  changes are tracked without bloating the household document. Every save in
  this app (survey edits, each approve/reject) writes one entry via
  `logChange()`.
- **GeoJSON-compatible `location: { lat, lng }`** — maps directly to a Mongo
  `Point` + `2dsphere` index for the heatmap/proximity queries.

### Item 13 fix ("ข้อมูลกำกับความช่วยเหลือด่วน")

The original single free-text field is split into three structured fields
(`access.accessType`, `access.landmark`, `access.notes`) so a rescue team can
filter/search by access category instead of reading prose under time pressure.
See `Step2Pin.tsx`.

## Offline sync (what exists vs. what's stubbed)

- **Exists:** every screen writes straight to IndexedDB via `saveHousehold()`
  — the app is fully usable with zero network from the first screen onward.
  `db.ts` exposes `trySyncPendingHouseholds()` as the integration point.
- **Stubbed, needs the backend:** the actual `POST` to a sync endpoint. Once
  the API exists, wire it into `trySyncPendingHouseholds()` and call it on
  `window.ononline` plus a periodic check. Conflict policy to decide with
  backend: last-write-wins per field vs. a merge — the `auditLog` already
  captures enough to support either.
- **PWA shell caching** (via `vite-plugin-pwa`) covers the app itself working
  offline (JS/CSS/HTML); it does not cover data sync, which is the
  IndexedDB layer above.

## PDPA / consent

- General health-data consent is captured per member on Member1 Info
  (`healthDataConsent`).
- Mental-health screening (Member5 Mood) requires its **own** separate
  consent (`mood.consentGiven`) before any category can be recorded, since
  it's a more sensitive special category than general health data — this
  was explicit in the agreed design ("เห็นด้วยกับ PDPA").
- Every consent flip and every review decision is written to `auditLog`.

## Open items for whoever picks this up next

1. **Backend API** — fully specified in [`docs/API.md`](docs/API.md): sync
   endpoint, per-section/whole approval endpoints, audit log, and the public
   map GeoJSON feed. Not implemented here — meant to be added to the existing
   backend.
2. **Map integration with the live platform** — confirm whether approved
   households should render as individual pins, a heatmap layer, or both on
   the existing sukhothaicare.in.th map, and whether that's a new layer on
   the current Leaflet map or a separate endpoint the main site polls.
3. **Push/alert on critical_red submissions** — not in scope here, likely a
   backend concern once the API exists.
4. **Native app** — only needed if offline web/PWA installation proves
   insufficient for อสม. devices in the field; see stack table above.

## Design reference

Mockups this build implements:
https://claude.ai/artifact/R25BXUheZ1UyAqZycEJWaF
