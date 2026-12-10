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

### Launch / operations 👤
- [ ] 4.25 👤 Decide whether to enable Sentry (set DSN in Vercel)
- [ ] 4.26 👤 Fill in the success metrics marked [TBD by owner] in 01_PRD
- [ ] 4.27 👤 Confirm the API cascade rules and the full role list (05_Schema [TBD])
- [x] 4.28 PIN change moved out of Edit Profile into a **Security** section using the new API `PATCH /users/:id/pin` (server SEC-04). The client no longer reads `user.pin` for PIN checks; own change → logout → /login. Must deploy together with the API change
- [x] 4.29 Mobile dashboard drawer menu didn't scroll (no overflow on the nav list; the profile footer was absolutely positioned over it). The drawer is now a flex column with a scrollable nav and a fixed footer
- [x] 4.30 Google search showed the old default Next.js/Vercel triangle favicon: `app/favicon.ico` (create-next-app default) was deleted in 1143e3a, leaving `/favicon.ico` 404 while Google kept its cached icon. Added `app/favicon.ico` (16/32/48 px) generated from the real logo `app/icon.png`
- [ ] 4.31 👤 After deploy: Google Search Console → URL Inspection on the home page → Request indexing, so Google re-fetches the favicon (can take days–weeks)

## Changelog
- 2026-11-12 — Created the 6-doc context architecture + CLAUDE.md + .cursorrules from the existing production code. No application code changed. Baseline: tsc ✅ lint ✅.
- 2026-12-03 — 4.28: Security section (`PinResetForm.tsx` rewritten, `Propile.tsx`), PIN logic removed from `useProfileForm.ts` + `ModernUpdateUser.tsx`, `changeUserPinHandler` / `useChangeUserPinMutation` / types added, `IUser.pin` optional. tsc ✅, eslint ✅ on changed files. Not deployed (deploy with the API).
- 2026-12-05 — 4.29: `components/layouts/DashboardLayout/index.tsx` mobile drawer → `flex flex-col`, nav `flex-1 min-h-0 overflow-y-auto overscroll-contain`, footer `shrink-0` (no longer absolute). tsc ✅, eslint ✅.
- 2026-12-10 — 4.30: added `app/favicon.ico` from the EBP logo (was 404; Google still showed the cached Vercel/Next default). No code change.
