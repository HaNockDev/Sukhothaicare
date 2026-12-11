# FloodGuard + SukhothaiCare: structure, must-fix and clay redesign

> Canonical copy: floodguard repo, docs/superpowers/specs/. Keep this file identical.

Date: 2026-12-11
Status: approved by the owner on 2026-12-11
Repos covered:

| Repo                                    | Path                      | Default work branch |
| --------------------------------------- | ------------------------- | ------------------- |
| floodguard (frontend + backend, GitLab) | `floodguard/`             | `dev`               |
| sukhothaicare frontend (GitHub)         | `sukhothaicare/frontend/` | `dev`               |
| sukhothaicare backend (GitHub)          | `sukhothaicare/backend/`  | `dev`               |

Audit evidence used for this design (read-only, 2026-12-11):

- `/private/tmp/claude-501/s/215739379643/scratchpad/audit-fe-floodguard.md`
- `/private/tmp/claude-501/s/215739379643/scratchpad/audit-fe-sukhothaicare.md`
- `/private/tmp/claude-501/s/215739379643/scratchpad/audit-be/codex-20261211-001121-31828.md`

The scratchpad can be cleared by a reboot. The first plan task commits this spec and the three reports into the floodguard repo (`floodguard/docs/superpowers/specs/` and `floodguard/docs/audits/`) on the phase 0 branch. Each sukhothaicare repo gets an identical copy of the spec whose header names the floodguard copy as canonical.

## 1. Intent

Two related apps serve flood response in Sukhothai province:

- **floodguard**: a public flood map where citizens send SOS requests and incident reports, officers work a task list, and admins see a dashboard and manage users and announcements.
- **sukhothaicare**: an offline-first PWA. อสม./อปพร. volunteers survey vulnerable households with it, and reviewers approve the surveys.

The owner wants both codebases cleaned up, the must-fix defects closed, and both apps moved onto one deliberate visual language. There is no deadline. The first outside viewer is the client, who will use the **admin and officer** side of floodguard and the **reviewer and admin** side of sukhothaicare. Those screens get polished first.

## 2. Goals

1. Close every must-fix defect: security holes in both backends, data-loss bugs in the sukhothaicare frontend, and token and role handling in the floodguard frontend.
2. One structure convention per app (folders, exports, file names, lint, format, editor settings), as close as practical across both apps.
3. One design system written as `DESIGN.md` plus a token file, shared by both apps. The style is light-mode claymorphism with realistic light and shadow, raised and pressed surfaces, no strokes, squircle corners everywhere (iPhone included), and illustrations.
4. Mobile first: safe areas, the iOS 26 Safari floating toolbar, 44 px touch targets, 16 px minimum input text, bottom sheets for mobile dialogs, and sensible scroll and paging. Desktop uses the full width with bento grids and no max-width page caps.
5. Every page is reviewed against its customer journey: what each role needs on it, and what to add, move or remove.
6. Complete page states in both apps: 403, 404, runtime error, chunk-load error (new version), offline, empty and loading.

## 3. Non-goals

- Dark mode. It is removed now; tokens are named so a dark theme can be added later.
- New product features beyond what the journeys need to work. Examples: shelters on the map, citizen request tracking, deleting households, a separate admin role in sukhothaicare, push notifications. These go in the parking lot (section 12).
- Merging the two apps into one codebase or a shared npm package.
- Native apps.

## 4. Anti-goals (failure even if it "works")

- Clay that fails contrast. Text must reach WCAG AA (4.5:1 body, 3:1 large). Component boundaries and focus must reach 3:1 (WCAG 1.4.11). Field users read these screens in sunlight.
- Focus shown only through shadow. Every focusable element gets a visible focus ring.
- Squircle polish that makes scrolling janky on mid-range phones.
- Two apps that look like strangers, or like copies with a different logo. They should read as siblings.
- Generic AI look: gradient heroes, coloured stripe cards, emoji used as UI icons, invented numbers.
- Losing survey data during any refactor step.

## 5. Constraints

- floodguard: React 19, Vite 7, Tailwind v4 (`@theme` in CSS), react-leaflet 5, recharts 3, lucide-react, tabs with width 4 and printWidth 100, `@/` alias, flat eslint config.
- sukhothaicare frontend: React 18, Tailwind v3 (`tailwind.config.ts`), react-leaflet 4, leaflet.heat, Dexie, zustand, vite-plugin-pwa, HashRouter. No eslint, prettier or editor config.
- Both backends: Express 4 + mongoose 9 on MongoDB. floodguard is JavaScript, sukhothaicare is TypeScript.
- floodguard CI deploys only from `uat` and `main` (`.gitlab-ci.yml`). Pushing `dev` does not deploy.
- The owner has Docker running locally, for MongoDB during backend checks.
- Git flow (owner's decision): branch from `dev`, merge back into `dev`, check, and only at the end merge `dev` into `main`. Nothing is pushed until the owner says so.

## 6. Approaches considered

| Approach                                                                                                                                                     | Trade-off                                                                                                                                                                                         | Decision                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **A. Foundations first, then restyle by journey.** Phases: must-fix, then structure and tooling, then the design system (gated by a style tile), then pages. | Every file is restyled once, on clean code. Visible change comes later, but the style tile runs in parallel with the first two phases, so the client still sees the direction early.              | **Chosen by the owner.**                  |
| B. Restyle admin and officer pages first on the current structure, then refactor.                                                                            | The client sees results fastest. But files are touched twice, sukhothaicare tokens get wired twice (Tailwind v3, then v4), and dark-mode classes have to be stripped from freshly restyled files. | Rejected.                                 |
| C. Rewrite the UI layer from scratch.                                                                                                                        | Most consistent result, but the highest regression risk. The sukhothaicare screens carry tightly coupled offline sync logic.                                                                      | Dropped. Not worth it without a deadline. |

## 7. Decisions already made

### 7.1 Owner decisions

- Approach A.
- Squircle corners are forced on iPhone too, not only on browsers with native support.
- Illustrations: ready-made clay-style 3D sets (Fluent Emoji 3D, MIT; 3dicons, CC0) for small and empty-state art, plus custom-made larger illustrations in the same style. The sukhothaicare nurse illustration is redrawn in the new style.
- Fonts: Anuphan for body in both apps, self-hosted. SaoChingCha for headings in floodguard only. JetBrains Mono is removed.
- sukhothaicare moves to Tailwind v4.
- Dark mode and the theme toggle are removed. The font-size controller stays.
- Both backends are production code, not reference code. Fix them and update their READMEs.
- Page states: both apps get 403, 404 and error pages, based on the floodguard error page and its large `clamp()` numerals.

### 7.2 Calls made by Claude (owner can overrule)

1. **sukhothaicare also moves to React 19 and react-leaflet 5**, together with Tailwind v4, so both apps share versions.
2. **The sukhothaicare data-loss bugs are fixed in this round** (section 8.2). Photos are resized on the device, kept as Blobs in IndexedDB, and uploaded to the backend, which stores them in MongoDB GridFS. No new infrastructure.
3. **Squircle technique.** One shared `Clay` surface primitive:
    - Chromium 139+ uses native `border-radius` + `corner-shape: squircle`, with clay `box-shadow` (outer and inset).
    - Safari and Firefox get a squircle SVG path computed from the element size (ResizeObserver, `figma-squircle` path math) and applied as `clip-path`. The outer shadow moves to a wrapper as `filter: drop-shadow(...)`, because clip-path cuts outer shadows. Inset shadows stay on the clipped element, so pressed surfaces still look pressed on iPhone.
    - The ready-made polyfill Hyperellipse is not used: in its Safari fallback it drops inset shadows, which removes the pressed look.
    - Performance guard: the squircle applies to surfaces (cards, buttons, inputs, chips, nav, sheets, tiles). Rows inside a list card are not individually clipped. A debug flag forces the fallback path in Chromium so it can be tested on desktop.
4. **Navigation.** Phones (under 768 px) use the floating bottom nav, kept in normal layout flow inside a `100dvh` app shell, which is the pattern sukhothaicare already uses. 768 px and wider use a side rail. floodguard's `position: fixed` nav is replaced.
5. **floodguard role switcher.** Role tabs are shown only to signed-in OFFICER and ADMIN accounts. Guests and citizens see a "เจ้าหน้าที่เข้าสู่ระบบ" entry instead. A restored role is accepted only if the account is allowed to use it.
6. **Desktop forms** sit in a bento layout (form card plus a context card such as map, preview or progress) rather than a narrow centred column. Field widths come from grid columns, not from page `max-width`.
7. **Geolocation** on the floodguard map is requested when the user taps "locate me" or opens a form that needs a location, not on page load.
8. **Minimal tests** only where must-fix logic lives: sync whitelist and ownership checks (backend, against MongoDB in Docker), `saveHousehold` resetting sync state and photo storage (frontend, Vitest + fake-indexeddb), and the floodguard token store.
9. **Household ownership.** Households get a server-set `ownerUserId`, taken from the token on first sync and never from the request body. sukhothaicare has no production deployment or real data yet (owner, 2026-12-11), so no backfill is written. `ownerUserId` is required on new rows, and local development data may be reset. The unused `testAuth` middleware (`middleware/auth.ts`, header-asserted user id) is deleted.
10. **Staff on `POST /incidents`.** The route uses the existing `optionalAuth` middleware. OFFICER and ADMIN tokens count as staff. Everyone else gets `status: OPEN` forced and a rate limit of 10 requests per 15 minutes per IP (env-tunable).
11. **CSP origins.** `connect-src` is built from the same API URL env var at container start (nginx `envsubst` template), so no origin is hard-coded. Tiles come from `tile.openstreetmap.org`; images from `self`, `data:` and `blob:`.
12. **Photos.** At most 6 per household, resized on device to 1280 px JPEG at quality 0.72, server limit 2 MB per file, `image/jpeg` or `image/webp` only. After upload, `photos[].assetId` holds the GridFS file id. Existing `assetId` values are dead `blob:` URLs and are shown as missing photos; there is nothing to migrate.
13. **Rollout compatibility.** Backends deploy before frontends. The sync whitelist ignores server-owned fields from old clients instead of rejecting the request, so cached PWA clients keep syncing. Each backend README gets a required-env checklist (`JWT_SECRET` of at least 32 characters, `CORS_ORIGINS`).
14. **Custom illustrations** are generated by Claude with an image-generation tool in the clay lighting of section 10.2. The owner approves them at the style tile gate. SaoChingCha's licence is checked before it ships; if it does not allow web embedding, floodguard headings fall back to Anuphan bold.

## 8. Phase 0: must-fix

### 8.1 Backends

The owner must rotate the MongoDB password found in `floodguard/backend/env.example:18` (committed in `6cc3561`). Code changes cannot undo that exposure.

**floodguard backend**

| Item                                              | Where                                                | Change                                                                                                                                                             |
| ------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Committed DB credentials                          | `backend/env.example:18`                             | Replace with placeholders. Note the rotation in the README.                                                                                                        |
| JWT secret fallback `"your-secret-key"`           | `src/utils/jwtHelper.js:3`                           | Refuse to start when `JWT_SECRET` is missing or shorter than 32 characters.                                                                                        |
| Anonymous `POST /incidents` accepts any `status`  | `src/routes/incidentRoutes.js:441`                   | Keep anonymous reporting. The server forces `status: OPEN` for non-staff callers and ignores client-sent assignment fields. Add a per-IP rate limit on this route. |
| Predictable seed passwords printed to the console | `scripts/createAdmin.js`, `scripts/createOfficer.js` | Read the password from env or a prompt, never print it, and refuse weak values.                                                                                    |
| CORS reflects any origin with credentials         | `src/app.js:28`                                      | Allowlist from `CORS_ORIGINS` env.                                                                                                                                 |
| README                                            | `backend/README.md`                                  | Env table, security notes, seed-script usage.                                                                                                                      |

**sukhothaicare backend**

| Item                                                      | Where                                                     | Change                                                                                                                                       |
| --------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Sync writes client `review` and other server-owned fields | `src/routes/households.ts:86,122` (`toDoc` spreads input) | Whitelist the fields a surveyor may sync. Server-owned fields (`review`, `displayCode`, audit fields) are never taken from sync.             |
| Any signed-in account can read any household              | `households.ts:167`                                       | Surveyors read only households they own (by token user id, not the `x-device-id` header). Reviewers read all.                                |
| Any signed-in account can read any audit log              | `households.ts:247`                                       | Same rule as above.                                                                                                                          |
| Async errors are not caught (Express 4)                   | `src/index.ts`                                            | A small `asyncHandler` wrapper on every async route, so errors reach the error middleware.                                                   |
| Photo upload (new, for 8.2)                               | new route                                                 | `POST /households/:uuid/photos` (multipart, size and type limits), stored in GridFS, `GET` with the same ownership rule.                     |
| README                                                    | `README.md`                                               | Remove the "test/reference only" wording; document env, photo storage and roles. The frontend README and `docs/API.md` are updated to match. |

### 8.2 Frontend must-fix

**sukhothaicare**

| Bug                                          | Where                                     | Fix                                                                                                                                                                                                |
| -------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edits after the first sync never sync again  | `src/lib/db.ts:32`                        | User edits set `syncMeta.syncedAt = null`. Server pulls use a separate save that keeps the sync state.                                                                                             |
| Photos lost on reload, never uploaded        | `src/screens/household/Step5Photo.tsx:13` | Resize to about 1280 px JPEG, store the Blob in a Dexie `photos` table, render via object URLs revoked on unmount, upload during sync, and delete the local copy after a confirmed upload.         |
| Draft only in memory                         | `src/lib/store.ts`                        | Persist the draft to IndexedDB. Switch the service worker to prompt-to-update and never reload while a draft has unsaved changes. Remove the `window.location.reload()` after the profile refresh. |
| Household data stays after logout            | `src/lib/auth.ts`                         | On logout, clear Dexie when nothing is pending. If rows are pending, warn and offer to sync first.                                                                                                 |
| Concurrent token refreshes                   | `src/lib/api.ts`, `auth.ts`               | Single-flight refresh. Stop sending the client-asserted `X-User-Id`.                                                                                                                               |
| Review "แก้ไข" always opens member 1          | `src/screens/household/Review.tsx:77`     | Set the active member before navigating.                                                                                                                                                           |
| PWA icons and favicon missing (no `public/`) | `vite.config.ts`, `index.html`            | Create `public/` with favicon, 192, 512 and maskable icons, and an apple-touch-icon. Link them in `index.html`.                                                                                    |
| Fonts and map tiles not cached offline       | `index.html`, workbox config              | Self-hosted fonts get precached. Add a CacheFirst runtime rule for OSM tiles with an entry cap.                                                                                                    |

**floodguard**

| Bug                                                           | Where                                                  | Fix                                                                                                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Two token stores (sessionStorage vs localStorage)             | `AuthContext.tsx`, `services/api.ts`, `authService.ts` | One `tokenStore` module. A 401 fires an `auth:expired` event and AuthContext logs out.                                                  |
| Restored role trusted without checking                        | `AuthContext.tsx:83`                                   | Accept a stored role only if `canAccessRole(storedRole, userRole)` is true.                                                             |
| Demo routes public in production                              | `AppMain.tsx:39-42`                                    | Move to `src/dev/` and register them only when `import.meta.env.DEV`.                                                                   |
| `react-dom/server` in the map chunk (103 kB gzip)             | `IncidentMarker.tsx`, `LocationPicker.tsx`             | Build Leaflet `divIcon` HTML from static SVG strings.                                                                                   |
| nginx drops security headers on static assets; no CSP or HSTS | `frontend/nginx.conf`                                  | Shared header snippet in every `location`; CSP, HSTS, Permissions-Policy; `immutable` only for `/assets/`; `no-cache` for `index.html`. |
| UAT API over plain HTTP to a public IP                        | `docker-compose.uat.yml:26`                            | Point at an HTTPS origin. If none exists yet, flag it to the owner rather than invent one.                                              |

## 9. Phase 1: structure and tooling

### 9.1 Shared conventions (both frontends)

- **Formatting:** keep floodguard's Prettier settings (tabs, width 4, printWidth 100) and copy them to sukhothaicare, with `prettier-plugin-tailwindcss`. Add `.editorconfig` and `.vscode/settings.json` (format on save, Prettier as the default formatter, eslint fix on save) plus `.vscode/extensions.json` to both apps.
- **Lint:** the same flat eslint config in both apps. Turn on `react-hooks/exhaustive-deps` and `react-refresh/only-export-components`. Turn on Tailwind class checks once Tailwind v4 is in both apps. The `no-relative-import-paths` rule enforces the `@/` alias in both apps.
- **Exports:** default export for route-level pages only (so `React.lazy` stays simple). Named exports for everything else (components, hooks, services, utils, types, constants). No barrel files except `components/ui/index.ts`.
- **Names:** PascalCase for component files; camelCase for hooks, services and utils. Folders are lowercase with no "Component" suffix. Fix the "Annoucement" typo across files and identifiers.
- **Types:** one `types/` folder per app, split by domain. Component prop types live beside their component.
- **Constants:** data-only `.ts` files with no JSX. Icon references are stored as components, not elements.
- **Hooks:** a `hooks/` folder. Context hooks sit next to their providers in a separate file, so fast refresh works.

### 9.2 Target trees

floodguard:

```
src/
  app/          App.tsx, routes.tsx (lazy routes + guards), Providers.tsx
  components/
    ui/         Clay, Button, IconButton, Input, Select, Multiselect, Textarea, Toggle,
                Chip, Card, Dialog, BottomSheet, Spinner, FontSizeControl, Illustration
    layout/     AppShell, AppBar, NavBar, SideRail, PageHeader, PageShell, ErrorBoundary
    map/        MapBoard, IncidentMarker, IncidentPolyline, IncidentDetail, LocationPicker, mapHelpers
    incident/   TaskCard, IncidentForm (+ sections)
    announcement/ AnnouncementCard
    user/       UserCard, ManageUserSheet
    dashboard/  StatTile
  pages/        one file per route, plus errors/ (Forbidden, NotFound, ErrorPage, ChunkError)
  hooks/  providers/  services/ (api, tokenStore, *Service)  types/  constants/  utils/
  dev/          demo pages (DEV only)
  styles/       tokens.css (generated from DESIGN.md), clay.css, fonts.css, index.css
```

sukhothaicare:

```
src/
  app/          App.tsx, routes.tsx (lazy), guards.tsx, paths.ts
  screens/      auth/ (Login, Register, PendingStatus, Account, ForgotPassword), home/,
                heatmap/, survey/household/, survey/member/, survey/Review,
                review/ (ApproveList, HouseholdDetail), admin/, errors/
  components/
    ui/         same primitive set as floodguard (Clay, Button, Input, ... BottomSheet, Illustration)
    form/       PillGroup, RadioCardGroup, CheckboxRow, SearchableSelect, ThaiAddressPicker
    layout/     AppShell, BottomNav, SideRail, WizardShell, PageHeader, ActionBar
    domain/     StatusPill, RoleBadge, SyncStatus, MemberTabs, PinMap
  db/           schema.ts, households.ts, photos.ts, drafts.ts
  services/     api client, auth, sync
  stores/       draft (persisted), settings (font scale, persisted), profile
  hooks/  types/  constants/  utils/  data/ (thaiAddress.json, lazy-loaded)
  styles/       tokens.css, clay.css, fonts.css, index.css
```

Screen files are renamed by content, not by number. Examples: `Step2Pin` becomes `LocationStep`, and `Member1Info` becomes `MemberInfoStep`. Route paths stay the same, and `/approve/:id` gets a `/households/:id` alias.

### 9.3 Platform work

- sukhothaicare: upgrade to React 19, react-leaflet 5 and Tailwind v4 (CSS-first config). Add `lucide-react` to replace 29 inline SVGs. Lazy-load routes, and dynamic-import `thaiAddress.json`.
- Remove dark mode: floodguard has 351 `dark:` uses in 37 files, plus `ThemeContext`, the toggle, `ThemeIcon`, the `@custom-variant dark` and the `.dark` CSS. The font-size part of `ThemeContext` becomes a `FontSizeProvider`.
- Font-size control works the same way in both apps: it sets `html { font-size }` within 80 to 140 percent, stored in localStorage. Every size is in rem. sukhothaicare drops its CSS `zoom` wrapper and its roughly 110 fixed-px text classes. Inputs never render below 16 px.
- Fonts: Anuphan as self-hosted variable woff2 (Thai + Latin subsets) in both apps. SaoChingCha converted to woff2 and subset, in floodguard only. JetBrains Mono deleted (38 MB `public/` drops to well under 1 MB). Every `@font-face` gets `font-display: swap`, and the body font is preloaded.
- Dead or broken CSS: remove the global hidden scrollbars (a `.no-scrollbar` utility stays for horizontal chip rows only). Replace the non-existent `animate-in` and `text-md` classes with real tokens and utilities.

## 10. Phase 2: design system

### 10.1 Artifacts

- `DESIGN.md` in each frontend repo, in the Google Labs design.md format (YAML front-matter tokens plus prose rules), written with the impeccable skill's document workflow. The two files are identical except for an app section (accent colour, heading font, illustration set). The floodguard copy is canonical. `floodguard/frontend/scripts/check-design-sync.mjs` takes the path of a local sukhothaicare checkout and diffs the shared part.
- `src/styles/tokens.css` (Tailwind v4 `@theme`) generated from or kept in sync with `DESIGN.md`.
- `src/styles/clay.css`: elevation recipes and the squircle fallback styles.

### 10.2 Visual language

- **Light source:** one, from the top left, used everywhere. Raised surfaces get a soft outer shadow down and to the right, an inner highlight at the top left and an inner shade at the bottom right. Pressed surfaces invert the inner pair.
- **Elevation levels:** `well` (pressed: inputs, toggles, search, selected segment), `flat` (page background), `raised-1` (cards, tiles), `raised-2` (buttons, chips, FAB), `floating` (nav, sheets, dialogs, popovers). Each level is a named shadow token; no ad-hoc shadows.
- **No strokes.** Boundaries come from fill contrast plus shadow. Where a boundary is the only cue (input wells, unselected chips), the fill difference must reach 3:1, or the control carries a second cue such as a label or an icon. This is verified on the style tile.
- **Focus:** a 2 px accent ring with offset, which is not a shadow, on every focusable element.
- **Corners:** a squircle radius scale (for example 12, 16, 24, 32 px; final values set on the style tile) with corner smoothing close to iOS. Nested radii follow `inner = outer - padding`.
- **Colour:** a warm-neutral clay base shared by both apps. One accent per app: floodguard uses its gold family, with a darker gold for text so contrast holds; sukhothaicare uses its blue `#0A6CBF`. Shared semantic tokens: danger (SOS), warning, success, info, and incident and task status colours used by markers, charts and pills. No gradients except inside illustrations.
- **Type:** Anuphan body; SaoChingCha display in floodguard. A rem scale with `clamp()` for display sizes, including the large error numerals. Base 16 px.
- **Motion:** pressing a button squishes it (shadow shrinks and it moves 1 px down) in 120 to 180 ms. Sheets slide up. No looping decorative motion except loaders. Everything respects `prefers-reduced-motion`.
- **Illustrations:** an `Illustration` component that loads local WebP or AVIF assets (no CDN, so it works offline). Fluent Emoji 3D and 3dicons assets are copied in, optimised, and credited in a `LICENSES/ASSETS.md`; their licences are checked first. Larger custom pieces follow the same clay lighting: the floodguard map and empty states, the sukhothaicare login nurse, and the error pages. UI icons stay lucide; 3D art is never used as a nav or button icon.

### 10.3 Style tile gate

Before any page is restyled, Claude builds a standalone style tile page per app. It shows two or three clay variants (shadow depth, base warmth, radius scale) applied to real components: a stat tile, a task card, a form with input wells, the bottom nav, a bottom sheet and an error numeral. It is rendered at 390 px and 1280 px in Chromium and WebKit, so the squircle fallback is visible. **The owner picks a variant. That approval is a gate.** The winning values are written into `DESIGN.md`.

### 10.4 Component set (both apps)

`Clay`, `Button` (primary, secondary, danger, ghost; sizes; loading), `IconButton` (44 px minimum), `Input`, `Textarea`, `Select`, `Multiselect`, `Toggle`, `Chip`, `SegmentedControl`, `Card`, `StatTile`, `Pill`, `Alert`, `Dialog` (native `<dialog>`: focus trap, Escape, `inert` background), `BottomSheet` (built on `Dialog`: drag handle, `max-height: 90dvh`, inner scroll, `overscroll-behavior: contain`, bottom safe-area padding; no sheet opened from another sheet), `ConfirmSheet`, `PageHeader`, `PageShell`, `ActionBar`, `NavBar`, `SideRail`, `PageState` (403, 404, error, chunk error, offline, empty), `Illustration`, `FontSizeControl`, `Spinner` and skeletons.

On phones every dialog in both apps renders as a bottom sheet. On desktop it renders as a centred dialog.

## 11. Phase 3: pages by customer journey

Order: floodguard admin and officer pages, and sukhothaicare reviewer and admin screens first (the client sees these), then the citizen and surveyor flows, then auth and page states.

### 11.1 Mobile browser chrome (both apps)

- Use `viewport-fit=cover`. The app shell is `height: 100dvh` with the content scrolling inside it.
- The top bar pads by `env(safe-area-inset-top)`, which covers the Dynamic Island in standalone and landscape modes. `theme-color` matches the top bar.
- The bottom nav stays in normal flow and pads by `max(12px, env(safe-area-inset-bottom))`. iOS 26 Safari handles fixed bottom bars badly. With inner scrolling the Safari toolbar does not collapse on scroll; we accept that for a stable layout.
- Scroll areas get bottom padding for the nav from one token (`PageShell`), not per-page `pb-24`/`pb-28`/`pb-30` values.
- Long lists use the existing infinite loader plus a visible "โหลดเพิ่ม" button as the accessible fallback.

### 11.2 floodguard

| Route                                    | Who              | Changes                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App bar                                  | all              | Split into `AppBar`, `RoleTabs`, `AuthButton` and a mobile menu sheet. Theme toggle removed. Font-size control moved into the menu sheet. Role tabs only for staff accounts (7.2 item 5). Switching role keeps the current route when it is allowed.                                                                                                        |
| `/` map                                  | all              | Map controls become clay icon buttons. Filters open in a bottom sheet. On phones, incident detail opens in a bottom sheet instead of a cramped Leaflet popup; desktop keeps a side panel. Geolocation only on demand. The empty roads and shelters placeholders are removed until that feature exists. Marker and polyline colours come from status tokens. |
| `/tasks`                                 | officer, admin   | `PageHeader` with status and category chips (the category options exist but are unused). `TaskCard` redesign, with the action logic shared with the map detail through one hook. Desktop shows a bento of task cards and keeps the "view on map" action.                                                                                                    |
| `/dashboard`                             | admin            | Full-width bento: stat tiles, status donut, type bar chart and a recent incidents list. Chart colours come from tokens. The existing data and the manual refresh stay.                                                                                                                                                                                      |
| `/users`                                 | admin            | Card list on phones, a dense bento or table on desktop. `ManageUserModal` becomes `ManageUserSheet`. Role and delete use `ConfirmSheet`. The redundant in-page role check is removed in favour of the route guard.                                                                                                                                          |
| `/announcements`, `/announcement-form/*` | all; admin edits | Announcement cards on the new `Card`. The form uses a two-card bento on desktop: the form and a live preview. `createdBy` no longer trusts the UI role.                                                                                                                                                                                                     |
| `/incident-form`, `/request-form`        | citizen, officer | Form sections become cards. The location picker sits in a well. Admins get the full category list, as officers already do. SOS keeps its red danger accent.                                                                                                                                                                                                 |
| `/register`                              | guest            | Same form system. Signed-in users are redirected away.                                                                                                                                                                                                                                                                                                      |
| Errors                                   | all              | `ForbiddenPage` shows a login action when the user is not signed in. Add a chunk-load error page ("มีเวอร์ชันใหม่ กดโหลดใหม่"). The error boundary is placed per route so the shell survives. Error numerals use the heading font and `clamp()` instead of a mono font, and get an `aria-label` because FuzzyText draws on a canvas.                             |

### 11.3 sukhothaicare

| Route                      | Who                             | Changes                                                                                                                                                                                                                                                                               |
| -------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/login`                   | public                          | New clay hero with a redrawn nurse illustration. Remove the visible seam line under the wave. Inputs at 16 px.                                                                                                                                                                        |
| `/register`                | public; also "my account" today | Split into Register, PendingStatus and Account (profile, font size, logout, clear device), with `/account` as the route for the last. The "บัญชี" tab goes to `/account`.                                                                                                               |
| `/` home                   | surveyor, reviewer              | Simplify the header: brand, greeting and one sync-status pill with "sync now". The font control moves to Account. The bell, which has no handler, is removed. The FAB stays for surveyors. Desktop gets a full-width bento master-detail.                                             |
| Survey wizard              | surveyor                        | One continuous progress indicator across household steps and the member loop (today it counts 3/5, 1/5, 2/5 and so on). Add "เพิ่มสมาชิกอีกคน" at the end of the member loop and "กลับไปหน้าสรุป" when coming from Review. The footer `ActionBar` pads for the safe area. Photos follow 8.2. |
| `/approve`, `/approve/:id` | reviewer (detail also surveyor) | Reviewer-first queue with status chips and pull-to-refresh. Detail uses section cards. Reject goes through `ConfirmSheet` with a reason. Add a `/households/:id` alias.                                                                                                               |
| `/admin/users`             | reviewer                        | Cards plus `ConfirmSheet` for approve, reject and password reset.                                                                                                                                                                                                                     |
| `/heatmap`                 | surveyor, reviewer              | Clay map controls and a `SegmentedControl` for local vs server data.                                                                                                                                                                                                                  |
| Page states                | all                             | Add a `*` NotFound route (today an unknown hash renders blank), a 403 page for reviewer-only routes, an error boundary, a chunk-load page and an offline banner on Login and Register.                                                                                                |

## 12. Parking lot (not in this round)

floodguard: shelters and roads on the map, citizen request tracking, SOS from the officer nav, dashboard time range, emergency contacts page.
sukhothaicare: deleting a household or member, a separate admin role, an audit log screen (`fetchAuditLog` exists but nothing uses it), a draft list, bulk approve.

## 13. Verification per phase

- `tsc -b`, eslint, prettier check and `vite build` clean in both frontends. Backends start against MongoDB in Docker and pass the smoke tests and the minimal tests from 7.2 item 8.
- UI: Playwright screenshots of every route at 390 px and 1280 px, in Chromium and WebKit, compared before and after. The `slop-scan.sh` result is recorded. Contrast is measured for text, input wells, chips and focus rings.
- Bundle sizes before and after are recorded. The target is no route above the current figures. The map route is expected to drop by about 100 kB gzip.
- Each phase is merged into `dev` in each repo only after its checks pass and the owner has seen the summary. `dev` into `main` happens once, at the end, on the owner's word.

## 14. Owner answers to the builder check

1. sukhothaicare has no production deployment and no real database yet. No data migration or backfill is needed.
2. The floodguard UAT and production APIs have no HTTPS domain yet. `docker-compose.uat.yml` stays as is and the README flags it. HSTS stays off until HTTPS exists; the nginx config carries it commented out with a note.

## 15. Left to the builder

- Exact token values, which are set at the style tile gate.
- The library choice for squircle path math (`figma-squircle` or equivalent; MIT required).
- Splitting phases into worker tasks and branch names within the git flow in section 5.
- Which Fluent Emoji 3D and 3dicons assets to use per empty state.
