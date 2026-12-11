# SukhothaiCare อสม. — Vulnerable Household Survey App

Offline-first PWA for อสม./อปพร. to survey vulnerable households in flood-risk
areas of Sukhothai and feed pins into the existing **SukhothaiCare / Flood-Guard**
platform (sukhothaicare.in.th), plus a review/approval flow for สสจ. staff.
Built responsive from the ground up: phone for field survey, tablet/iPad for
review.

> **Backend:** the API this app talks to is specified in
> [`docs/API.md`](docs/API.md) and implemented by the production backend repo,
> [HaNockDev/sukhothaicare-backend](https://github.com/HaNockDev/sukhothaicare-backend)
> (Node + Express + MongoDB). Its README lists the environment variables to set
> before a deploy (`MONGODB_URI`, `JWT_ACCESS_SECRET`, `CORS_ORIGINS`, and the
> Resend and bootstrap reviewer settings). Deploy the backend before this app.
> To point the app at a server, set `VITE_API_BASE_URL` (see `src/services/api.ts`).

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build + PWA service worker, in dist/
```

## Stack & why

| Concern                   | Choice                        | Why                                                                                                                                                    |
| ------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UI                        | React 18 + TypeScript + Vite  | Fast dev loop, one codebase for phone + tablet (no separate native build)                                                                              |
| Styling                   | Tailwind CSS                  | Utility breakpoints make the mobile/tablet split explicit and reviewable (see below)                                                                   |
| Offline storage           | Dexie (IndexedDB)             | Every write lands locally first; works with zero signal, which is the hard requirement                                                                 |
| State (in-progress draft) | Zustand                       | Simple cross-screen store for the multi-step wizard without prop-drilling                                                                              |
| Routing                   | react-router (HashRouter)     | Hash routing avoids server-side routing config, which matters for a PWA that may be opened from a home-screen icon with no backend yet                 |
| Map                       | Leaflet + OpenStreetMap tiles | Same stack already confirmed on the live sukhothaicare.in.th map, so pins are drop-in compatible                                                       |
| Offline shell             | vite-plugin-pwa               | Installable app icon + service worker caching of the app shell and of OpenStreetMap tiles already viewed (cache `osm-tiles`, up to 800 tiles, 30 days) |

If a native app (App Store / Play Store distribution, not just "Add to Home
Screen") turns out to be a hard requirement later, the screens/ and services/
folders port to React Native with moderate rework; the data model and sync
logic do not change.

## Responsive strategy: Mobile vs Tablet/iPad

Every screen is single-source, there is no separate tablet codebase. Layout
forks on Tailwind's custom `tablet:` breakpoint (`>= 768px`, see
`src/styles/index.css` `@theme`):

- **Phone (default, no prefix):** edge-to-edge single column, exactly the
  wizard flow from the approved Design canvas, one topic per page, big
  tap targets, bottom tab bar.
- **Tablet/iPad (`tablet:` prefix, >= 768px):**
    - **Home (household list)** and **ApproveList** switch to a **master-detail**
      layout: the list stays docked in a fixed-width left column, detail renders
      in a pane on the right, the same pattern iPad Mail/Notes/Settings use,
      instead of stretching a phone list full-bleed across a 1024px screen.
    - **Wizard forms** (the household and member steps) cap their content at a centered
      `max-w-xl` column with generous side margins, rather than stretching
      inputs edge to edge.
    - **RadioCardGroup** options lay out as a 2-column grid instead of a
      stacked list, since there's width to spare.
    - **HouseholdDetail**'s per-section approve/reject cards lay out as a 2-column
      grid so a reviewer can scan more of the household at once.
    - Bottom tab bar is hidden on tablet (`tablet:hidden`) in favor of the
      side panes doing double duty as navigation.

To extend this to a new screen: wrap content in the existing `WizardShell` (it
already handles the breakpoint), or follow the `tablet:` pattern used in
`Home.tsx` / `HouseholdDetail.tsx` for anything that needs its own layout.

## Screen inventory

| Screen                | Route                      | Notes                                                                                                                                                                                                                                                                   |
| --------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home (household list) | `/`                        | Master-detail on tablet; FAB starts new survey                                                                                                                                                                                                                          |
| Heatmap               | `/heatmap`                 | Density map of vulnerable households (Leaflet + `leaflet.heat`); point weight = sum of each member's risk level, per "ครัวเรือน (1 หมุด) ⟶ ผู้เปราะบางหลายคน...เพื่อดูความหนาแน่น", toggles between this device's local data and the backend's public approved-only GeoJSON feed |
| CaregiversStep        | `/survey/caregivers`       | Caregivers of the household                                                                                                                                                                                                                                             |
| LocationStep          | `/survey/pin`              | Leaflet map pin + **redesigned item 13** (access type / landmark / notes, see below)                                                                                                                                                                                    |
| HouseTypeStep         | `/survey/house-type`       |                                                                                                                                                                                                                                                                         |
| GoBagStep             | `/survey/go-bag`           |                                                                                                                                                                                                                                                                         |
| MemberInfoStep        | `/survey/member/1/info`    | Per-member tabs (`MemberTabs`) let a household add/switch between several vulnerable people                                                                                                                                                                             |
| MemberMedicalStep     | `/survey/member/2/medical` |                                                                                                                                                                                                                                                                         |
| MemberRiskStep        | `/survey/member/3/risk`    | Red/Yellow/White tiers, each with its own criteria checklist incl. "อื่น ๆ: ระบุ"                                                                                                                                                                                          |
| MemberEvacStep        | `/survey/member/4/evac`    |                                                                                                                                                                                                                                                                         |
| MemberMoodStep        | `/survey/member/5/mood`    | Separate PDPA consent gate for mental-health data specifically                                                                                                                                                                                                          |
| PhotoStep             | `/survey/photo`            | Camera capture, local preview                                                                                                                                                                                                                                           |
| Review                | `/survey/review`           | Per-section "แก้ไข" jump links; submit flips status to `submitted`                                                                                                                                                                                                       |
| ApproveList           | `/approve`                 | สสจ. review queue                                                                                                                                                                                                                                                       |
| HouseholdDetail       | `/approve/:id`             | **Per-section** approve/reject (location, house, each member), whole-household approve is disabled until every section is approved                                                                                                                                      |

## Data model

Local-first in IndexedDB (`src/db/schema.ts`, types in `src/types/household.ts`),
shaped to match 1:1 with the agreed MongoDB backend schema so the sync payload
is a straight serialization of the local record:

- **`households`**: one document per household, with an **embedded
  `members[]` array** (not a separate collection), per the agreed design,
  "ครัวเรือน (1 หมุด) ⟶ ผู้เปราะบางหลายคนในบ้านนั้น". This is what lets the
  platform's density heatmap aggregate per-pin member counts without a join.
  Each household carries a client-generated `householdUuid` (collision-proof
  across disconnected offline devices) and a `displayCode` the server assigns
  only after sync.
- **`auditLog`**: a separate append-only collection so "การสำรวจ/แก้ไขล่าสุด"
  changes are tracked without bloating the household document. Every save in
  this app (survey edits, each approve/reject) writes one entry via
  `logChange()`.
- **GeoJSON-compatible `location: { lat, lng }`**: maps directly to a Mongo
  `Point` + `2dsphere` index for the heatmap/proximity queries.

### Item 13 fix ("ข้อมูลกำกับความช่วยเหลือด่วน")

The original single free-text field is split into three structured fields
(`access.accessType`, `access.landmark`, `access.notes`) so a rescue team can
filter/search by access category instead of reading prose under time pressure.
See `LocationStep.tsx`.

## Offline sync

- Every screen writes straight to IndexedDB via `saveHousehold()`, so the app
  is fully usable with zero network from the first screen onward.
- When there is a connection, `syncAll()` in `src/services/sync.ts` sends local
  data in this order:
    1. Swap: a household still holding a `local:` photo id whose photo was
       already uploaded gets the server `assetId` first, so a stale local id
       never overwrites a good one on the server.
    2. Push: pending households go to `POST /households/sync`, at most 25 per
       request (the server refuses more than 50).
    3. Upload: photos of households the server already knows go to the photo
       route. A 404, 409 `PHOTO_LIMIT`, 413 or 415 is permanent and is not
       retried; anything else is retried on the next run.
    4. Re-push: a household whose `local:` id an upload just replaced is pushed
       again, so a new household with photos reaches the server in two pushes.

    Only one run happens at a time. A call that arrives during a run gets one
    more pass (at most 3 in total) before it resolves, so a household saved
    mid-run is pushed before that caller continues. Reviewer accounts never
    push: `/sync` is surveyor-only, and their decisions go through the PATCH
    endpoints. The server accepts only the fields a surveyor owns and ignores
    server-owned fields such as `review` (except `draft` or `submitted`),
    `displayCode`, `ownerUserId` and `syncMeta`. Syncing another surveyor's uuid
    returns the item status `"forbidden"`. See `docs/API.md` for the details.

- The app sends only the bearer token; the old `X-User-Id` header is gone. An
  expired access token is refreshed once, and concurrent requests share that
  single refresh.
- Logging out asks for confirmation if any household or photo has not been
  sent yet, or a survey is in progress, then clears the local data on the
  device.
- The service worker caches the app shell (JS/CSS/HTML) and map tiles the user
  has already seen, so a previously viewed area still renders offline. Data
  sync is the IndexedDB layer above, not the service worker.

## PDPA / consent

- General health-data consent is captured per member on MemberInfoStep
  (`healthDataConsent`).
- Mental-health screening (MemberMoodStep) requires its **own** separate
  consent (`mood.consentGiven`) before any category can be recorded, since
  it's a more sensitive special category than general health data, this
  was explicit in the agreed design ("เห็นด้วยกับ PDPA").
- Every consent flip and every review decision is written to `auditLog`.

## Open items for whoever picks this up next

1. **Backend API**: specified in [`docs/API.md`](docs/API.md) and
   implemented in the production backend repo (sync, photos, approvals, audit
   log, public map GeoJSON feed). Use the backend README's environment
   checklist for each deploy. There is no HTTPS API domain for UAT yet, so
   tokens and survey data cross the network unencrypted there until one
   exists. Do not enable HSTS before that.
2. **Map integration with the live platform**: confirm whether approved
   households should render as individual pins, a heatmap layer, or both on
   the existing sukhothaicare.in.th map, and whether that's a new layer on
   the current Leaflet map or a separate endpoint the main site polls.
3. **Push/alert on critical_red submissions**: not in scope here, likely a
   backend concern once the API exists.
4. **Native app**: only needed if offline web/PWA installation proves
   insufficient for อสม. devices in the field; see stack table above.

## Design reference

Mockups this build implements:
https://claude.ai/artifact/R25BXUheZ1UyAqZycEJWaF
