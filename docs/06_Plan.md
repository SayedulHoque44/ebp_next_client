# 06 — Plan

## Rules
1. Work top to bottom. A step starts only when its dependencies are [x].
2. One step at a time. Tick [ ] → [x] only after the quality gates pass (04_TRD), then add a dated Changelog line.
3. New work discovered → add a new unchecked step in the right phase. Respect the Non-Goals (01_PRD).
4. Steps marked 👤 are owner actions. The agent must not do them.
5. **Production project:** every change must be minimal and reversible. No route renames, no dependency changes without a 04_TRD update, and ask before anything destructive.

**Legend:** [x] done · [ ] todo · 👤 owner action · ⚠ risk found during documentation (2026-11-12)

## Phase 1 — Foundation: setup, data layer, API clients
- [x] 1.1 Next.js 16 App Router + TS strict + pnpm + Tailwind v4 tokens (`styles/globals.css`)
- [x] 1.2 Providers: AntdRegistry, TanStack Query v4, sonner Toaster
- [x] 1.3 Axios instance + auth interceptor + 401/403 logout (`lib/api.ts`)
- [x] 1.4 Generic `useApiQuery` / `useApiMutation`
- [x] 1.5 Auth store (Zustand persist) + AuthProvider + `useAuth`
- [x] 1.6 Feature data layers: Argument, Auth, Blog, CourseVideo, QnaPdf, Quiz, QuizImg, System, Topic, UniContent, User, YTVideo
- [x] 1.7 S3 presigned upload hooks (`hooks/useFileUploadAWS.ts`)
- [x] 1.8 Sentry wiring (disabled until a DSN is set)

## Phase 2 — Core logic: state & data fetching
- [x] 2.1 Login / register / getMe / logout flows
- [x] 2.2 Route guards: PrivateRoute, AdminRoute, PaidOnlyRoute, `useIsLocked`, `paidGurdRoute`, DayPrivateRoute
- [x] 2.3 Quiz play + result + user played quiz recording
- [x] 2.4 Course video player settings store + per-lesson progress (localStorage)

## Phase 3 — UI integration
- [x] 3.1 Public site: home sections, blogs + single blog (server metadata), feedback, YT free videos, App pages, privacy policy
- [x] 3.2 Auth pages: login, register
- [x] 3.3 Dashboard: home tiles, simulazioneEsame, quizPerArgument/topicSelection, ripassoErrori, theory, cerca
- [x] 3.4 Dashboard media: courseVideo (+ part player), PrivateVideos, patenteBooks/PDFBook, QNAPdf, quizBook, trucchi, studentNotes, pages/[uniContentId]
- [x] 3.5 Profile page (`/propile/[id]`) with admin edit, course time, devices
- [x] 3.6 Admin: users, blogs, quiz (arguments/topics/quizzes/theory), images, content, system
- [ ] 3.7 `/dashboard/courseVideo/[partId]` is a placeholder heading. Decide: implement or redirect to `/part` (👤 decide first)

## Phase 4 — Edge cases, tests & launch

### Verified
- [x] 4.1 `pnpm exec tsc --noEmit` passes (2026-11-12)
- [x] 4.2 `pnpm lint` passes (2026-11-12)
- [x] 4.3 Live on Vercel

### Next steps (found during documentation — fix one at a time, smallest change first)
- [ ] 4.4 ⚠ **Security:** `components/shared/Translation.tsx` has a hardcoded RapidAPI key fallback. Remove the literal and rely on `NEXT_PUBLIC_RAPIDAPI_KEY` only (depends on 4.5)
- [ ] 4.5 👤 Rotate the RapidAPI key (the old one is in git history) and set `NEXT_PUBLIC_RAPIDAPI_KEY` in Vercel
- [ ] 4.6 ⚠ **Build risk:** git tracks `features/auth/` but the disk and 36 imports use `features/Auth/`. A clean Linux build from git may fail. Fix with `git mv features/auth features/tmp && git mv features/tmp features/Auth`, then verify a Vercel preview build (depends on 4.7)
- [ ] 4.7 👤 Confirm how production deploys (Vercel Git integration vs `vercel` CLI from Windows)
- [ ] 4.8 ⚠ Header/footer link to `/YTFreevideo` and the canonical is `/YTFreevideo`, but the route is `/YTFreeVideo` (case-sensitive → 404 risk). Point the links at the real route. Do not rename the route
- [ ] 4.9 ⚠ Admin pages other than userManagment have no client `AdminRoute`. Move `AdminRoute` to `app/dashboard/adminManagment/layout.tsx`
- [ ] 4.10 👤 Confirm the API rejects non-admin writes on every admin endpoint (security is server-side)
- [ ] 4.11 ⚠ `/propile/[id]` has no `PrivateRoute`. Verify the behaviour when logged out and add a guard if needed
- [ ] 4.12 Root `app/layout.tsx` metadata is still "Create Next App". Set the real title/description template and `metadataBase`
- [ ] 4.13 Add a `typecheck` script (`tsc --noEmit`) to `package.json` (TRD update)
- [ ] 4.14 Add `.env.example` with variable names only
- [ ] 4.15 ⚠ **Silent bug:** no react-hot-toast `<Toaster>` is mounted (only sonner's), so all `react-hot-toast` messages (paid-gate reasons, etc.) never show. Migrate `react-hot-toast` usages (~30 files, incl. PaidOnlyRoute, utils/utils.tsx) to `utils/toast.ts`, then remove the dependency (TRD update)
- [ ] 4.16 Replace sweetalert2 confirms with antd `Modal.confirm` (TRD update; README TODO)
- [ ] 4.17 Consolidate video players (drop `video-react` / `react-player` if unused) — audit usages first
- [ ] 4.18 Remove the duplicate admin route `adminManagment/uniContent/single` (only if nothing links to it)
- [ ] 4.19 Add `prefers-reduced-motion` handling to AOS/framer-motion sections
- [ ] 4.20 Remove `console.log` calls of auth responses in `features/Auth/hooks/auth.hooks.ts`
- [ ] 4.21 Topic/argument single pages: fetch by id instead of relying on navigation state (README TODO)
- [ ] 4.22 Pinned blog not showing on the home page (README TODO) — verify first
- [ ] 4.23 Introduce a test runner (Vitest + Testing Library) for guards and `utils` — needs a TRD update and owner approval
- [ ] 4.24 Re-enable the husky pre-push `pnpm build` (or a CI build) once build time is acceptable

### Performance plan (review 2026-12-26; one step per deploy, measure before/after)
- [x] 4.42 **Live bug:** `QuizPerArgument/TopicSelection.tsx` asked for `limit: 1000`, the API caps at 100 and there are 565 topics → choosing about 3+ chapters hid topics. Now loads every page (`getAllTopicsByArgumentIdsHandler`, 100 per request, sort `createdAt,_id`). (`CourseVideo.tsx` also sends 1000; 28 records, harmless today)
- [x] 4.43 Shared query keys: **not a bug, no code change.** `useGetBlogs` and `useGetSubContents` already append `params` to the key, so the home blogs/sliders, VideoContainer2 and Private Videos do not collide. Other list keys checked: no collision found
- [x] 4.44 Full-screen loader on every getMe refetch (`auth.hooks.ts` + `PrivateRoute`): a network reconnect unmounted the current page (a quiz in progress was lost). The loader now shows only while there is no user yet
- [ ] 4.45 Simulation + RipassoErrori: remove the `refetch()` 50 ms after enabling (double request / old quiz shown first when cached)
- [ ] 4.46 Longer `staleTime` for content (arguments, topics, UniContent, QnA, systems); keep user, stats and quiz data as they are; check admin edits still invalidate
- [ ] 4.47 Replace `moment-timezone` (13 files, ≈114 KB gzip on 25 of 34 built pages) with `Intl`/a small helper. Keep the exact date output and time zone (TRD update)
- [ ] 4.48 Load on demand: quiz modal, video players, swiper, PosterPopup/PinnedBlog, sweetalert2, Sentry (≈60 KB gzip loaded while no DSN is set)
- [ ] 4.49 Home page: fetch blogs/videos/poster on the server with revalidation, so visitors don't wait for the API. ⚠ Next's fetch cache stores only status 200 and the API returns 201 → use page `revalidate`/`unstable_cache`
- [ ] 4.50 Dashboard: get course times with getMe instead of a second request (dep: server adds an optional field)
- [x] 4.51 Ask the API only for the fields a page shows (`fields=`): topic selection, course video parts + lessons, content pages, private videos, video sliders, Cerca. Chapter list left as is: it shares its cache key with the admin page
- [x] 4.52 Dashboard, Profile and Patente Books share one cached user (`QUERY_KEY.SINGLE_USER`); before, the dashboard had its own key and missed profile edits. ⚠ A page that shows a new field from a trimmed list must add it to that page's `fields`
- [ ] 4.53 Send the light options for exams, topic cards and videos (dep: server 4.N48 deployed first)
- [x] 4.54 Ripasso Errori shows every wrong answer with infinite scroll (it stopped at 10: the page read `meta.totalPages`, the API sends `totalPage`). Reusable `InfiniteScroll` + `useApiInfiniteQuery`. A reconnect no longer replaces the questions of a running quiz
- [ ] 4.55 Admin UserManagment reads `meta.totalPages` too, so its page-reset never runs; fix it and the client types

### Launch / operations 👤
- [ ] 4.25 👤 Decide whether to enable Sentry (set DSN in Vercel)
- [ ] 4.26 👤 Fill in the success metrics marked [TBD by owner] in 01_PRD
- [ ] 4.27 👤 Confirm the API cascade rules and the full role list (05_Schema [TBD])
- [x] 4.28 PIN change moved out of Edit Profile into a **Security** section using the new API `PATCH /users/:id/pin` (server SEC-04). The client no longer reads `user.pin` for PIN checks; own change → logout → /login. Must deploy together with the API change
- [x] 4.29 Mobile dashboard drawer menu didn't scroll (no overflow on the nav list; the profile footer was absolutely positioned over it). The drawer is now a flex column with a scrollable nav and a fixed footer
- [x] 4.30 Google search showed the old default Next.js/Vercel triangle favicon: `app/favicon.ico` (create-next-app default) was deleted in 1143e3a, leaving `/favicon.ico` 404 while Google kept its cached icon. Added `app/favicon.ico` (16/32/48 px) generated from the real logo `app/icon.png`
- [x] 4.32 Redesigned the 404 page (`components/handler/NotFoundPage.tsx`): portable, Tailwind-only (default violet palette, inline SVG, no project imports) with 404 + "Something went wrong" + "Page not found" + Go Home and Refresh buttons
- [x] 4.33 Portable "temporarily unavailable" page, one self-contained file `app/unavailable/page.tsx` (server component, Tailwind-only, noindex, optional `MESSAGE` constant, "Try again" = link to current URL, no JS needed)
- [x] 4.34 Site on/off switch: `proxy.ts` reads the agency Project Control status URL (`PROJECT_CONTROL_URL`), 1.5 s timeout, 60 s cache, fail-open; off → `/unavailable` with 503 + `Retry-After` — `proxy.ts` done; tested against a mock (off → 503 + Retry-After + message incl. Bengali; on again; server-off also blocks; hanging/dead URL → site stays on; browser-sent message header ignored)
- [ ] 4.35 👤 After the agency API is deployed: add EBP in agency Admin → Project control, copy its status URL, set `PROJECT_CONTROL_URL` in the EBP Vercel project (Production), redeploy, then test off/on once
- [x] 4.36 Cut Vercel image transformations (≈4.1K of 5K/month): `minimumCacheTTL` 31 days (CloudFront sends no Cache-Control, so variants were re-transformed every 4 h), fewer `deviceSizes`/`imageSizes`, `qualities: [75]`, webp only; `unoptimized` on YouTube thumbnails + small local icons/GIFs (18 images); real `sizes` on book covers, course-video banner, blog hero, poster popup. `remotePatterns` left as-is (old DB image URLs may use `i.ibb.co`/query strings)
- [ ] 4.37 👤 ~1 week after deploying 4.36: compare Vercel Observability → Image Optimization (transformations, cache writes) with the week before
- [ ] 4.38 👤 Optional: set `Cache-Control: public, max-age=31536000` on S3/CloudFront objects (faster browser caching)
- [x] 4.40 API now caps `limit` at 100 (server SEC-17): `limit: 1000` → `limit: 100` in 11 places, 8 files under `components/features/Dashboard/` (admin QuizManagment Arguments/Quizzes/Topics lists + Single* and index quiz-image pickers, admin UniContent, student QuizPerArgument). Deploy together with the server change
- [ ] 4.41 Paging for lists that can exceed 100 (follow-up to 4.40): admin quiz-image pickers (6 calls, newest 100 only), admin Quizzes and Topics lists (fixed `page: 1`, first 100 only); check Arguments/QuizPerArgument/UniContent counts. 👤 say which admin screens need all records
- [ ] 4.39 `components/features/Dashboard/PatenteBooks/SingleBook.jsx` is dead legacy code (react-router-dom imports, not imported anywhere). Delete after owner OK
- [ ] 4.31 👤 After deploy: Google Search Console → URL Inspection on the home page → Request indexing, so Google re-fetches the favicon (can take days–weeks)

## Changelog
- 2026-11-12 — Created the 6-doc context architecture + CLAUDE.md + .cursorrules from the existing production code. No application code changed. Baseline: tsc ✅ lint ✅.
- 2026-12-03 — 4.28: Security section (`PinResetForm.tsx` rewritten, `Propile.tsx`), PIN logic removed from `useProfileForm.ts` + `ModernUpdateUser.tsx`, `changeUserPinHandler` / `useChangeUserPinMutation` / types added, `IUser.pin` optional. tsc ✅, eslint ✅ on changed files. Not deployed (deploy with the API).
- 2026-12-05 — 4.29: `components/layouts/DashboardLayout/index.tsx` mobile drawer → `flex flex-col`, nav `flex-1 min-h-0 overflow-y-auto overscroll-contain`, footer `shrink-0` (no longer absolute). tsc ✅, eslint ✅.
- 2026-12-10 — 4.30: added `app/favicon.ico` from the EBP logo (was 404; Google still showed the cached Vercel/Next default). No code change.
- 2026-12-10 — 4.32: 404 page redesign (`NotFoundPage.tsx` rewritten, `app/not-found.tsx` wrapper removed). tsc ✅, eslint ✅.
- 2026-12-10 — 4.33: `/unavailable` page (single file `app/unavailable/page.tsx`). tsc ✅, eslint ✅, checked in headless Chrome at 1440 px.
- 2026-12-10 — 4.34: `proxy.ts` site on/off switch + `/unavailable` reads the message header. tsc ✅, eslint ✅, `pnpm build` ✅, end-to-end test against a mock status server ✅. TRD folder/env/security updated.
- 2026-12-10 — 4.34 follow-up: site ON → `/unavailable` redirects home (307 in `proxy.ts`; page also redirects when the proxy's `x-project-control-off` mark is missing); OFF response adds `X-Robots-Tag: noindex, nofollow`. tsc ✅, eslint ✅, build + mock test ✅ (ON 307, OFF 503 on any page).
- 2026-12-11 — `proxy.ts` now follows only the Website switch (`clientEnabled`); Server switch off no longer hides the site (owner). tsc ✅, eslint ✅.
- 2026-12-20 — 4.36: image transformation cost cut (`next.config.ts` images + 22 one-line `unoptimized`/`sizes` additions in 18 components). tsc ✅, lint ✅, `pnpm build` ✅, `next start` check: optimizer returns `max-age=2678400`, icons served from `/_next/static/media`, home page renders. TRD security rule 8 updated.
- 2026-12-26 — 4.40: `limit: 1000` → `limit: 100` in 11 places (8 files) to match the server's new 100 cap (SEC-17). tsc ✅, eslint (changed files) ✅. Lists > 100 records show the first 100 until 4.41. Not deployed.
- 2026-12-26 — Performance review (with the server repo): static code, existing `.next` build sizes, a few public GETs. Added 4.42–4.50. No code changed.
- 2026-12-26 — 4.42 + 4.44 fixed; 4.43 closed as a wrong finding. tsc ✅, eslint (changed files) ✅. Topic loader run against live GET data: 565 of 565 in 6 requests (was 100). Reconnect tested in headless Chrome with a fake API: old code unmounts the page, new code does not. Not deployed.
- 2026-12-27 — 4.51 + 4.52 (12 files). tsc ✅, eslint (changed files) ✅. Live GET data with and without `fields`: every field the UI uses is identical in 10 requests; topic cards 28.5 → 8.2 KB gzip per 100. Headless Chrome with a fake API: one user request across dashboard, books and course video. Not deployed.
- 2026-12-27 — 4.54 (4 files, 2 new). tsc ✅, eslint (changed files) ✅. Headless Chrome with a fake API: 47 of 47 items, no duplicates, failed page recovers with "Riprova", empty list, running quiz survives a tab switch and a reconnect. Not deployed. Added 4.55.
