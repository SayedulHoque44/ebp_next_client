# 04 — Technical Requirements

**Rule:** the stack is locked. Adding, removing or upgrading a dependency requires updating this file first. Package manager: **pnpm** (lockfile `pnpm-lock.yaml`; `package-lock.json`/`yarn.lock` are gitignored).

## Locked stack (installed versions, 2026-11-12)
| Area | Package | Version |
|---|---|---|
| Runtime | Node (dev machine) | 22.17.1 · pnpm 10.11.0 |
| Framework | next (App Router) | 16.0.10 |
| UI runtime | react / react-dom | 19.2.1 |
| Language | typescript | 5.9.3 (`strict` per tsconfig) |
| Styling | tailwindcss + @tailwindcss/postcss | 4.3.0 |
| UI kit | antd · @ant-design/icons · @ant-design/nextjs-registry · antd-style | 6.4.3 · 6.2.3 · ^1.3.0 · 4.1.0 |
| Server state | @tanstack/react-query (+ devtools) | **4.44.0 (v4 API)** |
| Client state | zustand | 5.0.13 |
| HTTP | axios | 1.16.1 |
| Forms | react-hook-form · @hookform/resolvers · zod | 7.76.0 · 3.10.0 · 3.25.76 |
| Animation | framer-motion · aos · swiper | 12.39.0 · 2.3.4 · 10.3.1 |
| Video | @vidstack/react (course player) · react-youtube · react-player · video-react | 1.12.13 · 10.1.0 · 3.4.0 · 0.16.0 |
| Toast / dialogs | sonner (standard) · react-hot-toast (legacy) · sweetalert2 (legacy) | 2.0.7 · 2.6.0 · 11.26.24 |
| Icons | react-icons · @phosphor-icons/react | 5.6.0 · 2.1.10 |
| Dates | moment-timezone · react-datepicker | 0.6.2 · 9.1.0 |
| Utils | clsx + tailwind-merge (`cn`), lodash, @uidotdev/usehooks | — |
| Monitoring | @sentry/nextjs | 10.53.1 (**disabled**: `dsn: undefined`) |
| Lint / hooks | eslint 9.39.4 + eslint-config-next 16.0.10 · husky 8.0.3 | |
| Hosting | Vercel | project `ebp-next-client` |

## Forbidden / avoided
- New toast/alert libs. Use `utils/toast.ts` (sonner). Don't add new `react-hot-toast` or `sweetalert2` usages.
- New video players. Use `@vidstack/react` for files and `react-youtube` for YouTube.
- TanStack Query v5 APIs (`useQuery({ ... })` object-only signatures with `isPending`, removed `onSuccess`) — this repo is on v4.
- `fetch` wrappers or a second axios instance. Use `lib/api.ts`.
- moment alternatives mixed in (dayjs, date-fns), redux, styled-components, CSS-in-JS beyond antd-style.
- `react-adsense` is installed but commented out. Don't enable it without owner approval.

## Architecture
```
Browser ──► Vercel (Next.js 16)
   │         ├─ Server: page.tsx = metadata + shell (SSR/static)
   │         │    └─ blogs/[id] generateMetadata ──► API (server-side axios, no token)
   │         └─ Client: feature components ("use client")
   │               TanStack Query (staleTime 60s) ─► features/<X>/hooks ─► features/<X>/apis
   │                                                         │
   │                                     lib/api.ts (axios, baseURL=NEXT_PUBLIC_API_URL,
   │                                     Authorization: <raw token from Zustand/localStorage>)
   │                                                         ▼
   │                                       External EBP REST API (separate repo)
   │  auth boundary = API (401/403 ⇒ client clears token → /login)
   ├─► CloudFront CDN d1vstek0gf8y4r.cloudfront.net (images/videos/PDFs, NEXT_PUBLIC_AWS_IMAGES_CDN_BASE_URL)
   ├─► S3 presigned PUT (URLs issued by API /media/*)
   ├─► YouTube (embeds, img.youtube.com thumbnails), Google Drive links (PDFs)
   └─► RapidAPI deep-translate (Translation.tsx) · Web Speech API (TextSpech.tsx)
```
Route guards are **client-side only** (`providers/*Route.tsx`). They are UX, not security.

## Folder structure
```
app/                     routes only: page.tsx (metadata + one feature component), layout.tsx
  (others)/              public pages sharing MainLayouts
  dashboard/             PrivateRoute + DashboardLayout; adminManagment/ = admin
  unavailable/page.tsx   portable "temporarily unavailable" page (target of proxy.ts)
proxy.ts                 site on/off switch (Next 16 proxy = middleware), reads PROJECT_CONTROL_URL
components/
  features/<Page>/       page-level UI split into components/, hooks/, config/, data/
  layouts/               Header, Footer, DashboardLayout, MainLayout
  shared/                reusable widgets (Form, QuizScreen, SkeletonLoader, modals…)
  ui/                    primitives: Button, Container, Typography
  handler/               ErrorPage, Loading, NotFoundPage
features/<Domain>/       data layer per API resource
  apis/<x>.apis.ts       ENDPOINT map + axios handlers (return res.data)
  hooks/<x>.hooks.ts     useApiQuery/useApiMutation wrappers
  interface/<x>.interface.ts  request/response types
  store/                 zustand stores (Auth, User settings, CourseVideo progress)
lib/                     api.ts (axios instance), hooks/useApiQuery|useApiMutation, utils.ts (cn)
providers/               Providers, Tanstack, Auth context, Private/Admin/PaidOnly routes
hooks/                   cross-cutting hooks (useIsLocked, useFileUploadAWS, media)
constants/ utils/        static data, zod Schemas.ts, toast.ts, helpers
styles/globals.css       design tokens (see 03_UI_Spec)
public/assets/           static images
```
⚠ Git tracks `features/auth/` (lowercase), but the folder on disk and 36 imports use `features/Auth/`. Windows ignores the difference. Don't "fix" it casually — see 06_Plan.

### Pattern for a new feature
1. Types → `features/<Domain>/interface/<domain>.interface.ts` (use the `{ success, message, data }` envelope).
2. Endpoints + handlers → `features/<Domain>/apis/<domain>.apis.ts` (`ENDPOINT` object, use `api` from `@/lib/api`).
3. Hooks → `features/<Domain>/hooks/<domain>.hooks.ts` using `useApiQuery` / `useApiMutation`. Query keys are arrays starting with a stable string.
4. UI → `components/features/<Page>/` (client components). Validation schema goes in `utils/Schemas.ts`.
5. Route → `app/.../page.tsx`: a Server Component exporting `metadata` that renders the feature. Wrap it in `PaidOnlyRoute`/`AdminRoute` if needed.
6. Update 02_AppFlow (route) and 05_Schema (shapes).

## Interfaces — external EBP API (consumed)
Envelope: `{ success: boolean, message: string, data: T }`. Lists: `data = { meta: { page, limit, total, totalPages }, result: T[] }`. Errors: read `response.data.message` (fallback `.error`). Auth header: `Authorization: <token>` (no `Bearer`). Auth column: P = public, U = token, A = admin (enforced by the API, assumed).

| Resource | Endpoints (method path) | Auth |
|---|---|---|
| Auth | POST `/users/login` {phone,pin,deviceInfo} · POST `/users/register` | P |
| Me | POST `users/getMe` {deviceInfo} | U |
| Users | GET `/users` · GET/PATCH/DELETE `/users/:id` · PATCH `/users/device/deleteDevices` | A (GET/PATCH self: U) |
| User PIN | PATCH `/users/:id/pin` {currentPin?, newPin} → `{reLoginRequired}` (own: currentPin required, then logout → /login; admin: any user) | U (self) / A |
| Course times | POST `/courseTimes` · DELETE `/courseTimes/:id` | A |
| Blogs | GET `/blogs` · GET `/blogs/:id` · POST `/blogs` · PATCH/DELETE `/blogs/:id` | GET P, write A |
| Arguments | GET/POST `/arguments` · PATCH/DELETE `/arguments/:id` | GET U, write A |
| Topics | GET/POST `/argTopics` · GET/PATCH/DELETE `/argTopics/:id` · POST `/argTopics/get-by-argIds` | GET U, write A |
| Quizzes | GET/POST `/Quizzes` · GET/PATCH/DELETE `/Quizzes/:id` · GET `/Quizzes/random/thirty-quizzes` · POST `/Quizzes/random/by-topics-ids` | U / A |
| User quizzes | GET `/userQuizzes` · GET `/userQuizzes/random-played-quizzes` · POST `/userQuizzes/create` · GET `/userQuizzes/singlet-user-quiz-statistics/:userId` | U |
| Quiz images | GET/POST `/quizImages` · PATCH/DELETE `/quizImages/:id` · GET `/quizImages/image-meta/:id` | A |
| UniContent | GET/POST `/UniContent` · PATCH/DELETE `/UniContent/:id` · GET/POST `/UniContent/SubContent` · PATCH/DELETE `/UniContent/SubContent/:id` | GET P/U, write A |
| Course videos | GET `/CourseVideos/:partId` · GET `/CourseVideosSingle/:videoId` | U (paid) |
| YT videos | GET/POST `/YTVideo` · DELETE `/YTVideo/:id` | GET P, write A |
| QNA PDF | GET/POST `/QNAPdf` · DELETE `/QNAPdf/:id` | U / A |
| System | GET/POST `/system` · GET/DELETE `/system/:id` · PATCH `/system/:id/update` | GET P, write A |
| Media (S3) | POST `/media/uplode-small-file` · POST `/media/upload/multipart/start` · POST `/media//uplode-BigFile/complete` | A |

Paths are copied exactly, including the existing typos (`uplode`, `singlet`, `//`). Don't "correct" them on the client alone.

## Third-party services
| Service | Purpose | Required |
|---|---|---|
| EBP REST API | all data + auth | required |
| AWS S3 + CloudFront | media storage/CDN | required |
| Vercel | hosting/build | required |
| YouTube | video embeds/thumbnails | required |
| RapidAPI deep-translate | in-quiz translation | optional |
| Sentry | error monitoring (currently off) | optional |
| Google Drive | PDF links | optional |

## Environment variables (names only)
| Name | Where | Used in |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `.env` / Vercel | `lib/api.ts` |
| `NEXT_PUBLIC_AWS_IMAGES_CDN_BASE_URL` | `.env` / Vercel | `utils/utils.tsx` |
| `NEXT_PUBLIC_RAPIDAPI_KEY` | Vercel (not in local `.env`) | `components/shared/Translation.tsx` |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | unset | `next.config.ts` (enables Sentry wrapper) |
| `SENTRY_AUTH_TOKEN` | `.env.sentry-build-plugin` | Sentry source-map upload |
| `BROWSERSLIST_IGNORE_OLD_DATA` | `.env` | build noise |
| `PROJECT_CONTROL_URL` | Vercel (server-only, optional) | `proxy.ts` — agency Project Control status URL; unset = switch disabled |
No `.env.example` exists, and all `.env*` files are gitignored. This table is the placeholder reference.

## Security constraints (non-negotiable)
1. Never commit or print secrets. `NEXT_PUBLIC_*` values are shipped to the browser, so never put a private secret in one.
2. No hardcoded keys in source. (Existing violation: the RapidAPI fallback literal in `Translation.tsx` — see 06_Plan.)
3. Every protected route and admin action relies on the **API** for authorization. Client guards are cosmetic.
4. The token lives in localStorage (`EBP_CLIENT_AUTH_STORE`). Never render untrusted HTML without sanitising it (an XSS bug would steal the token). There is no `dangerouslySetInnerHTML` today; keep it that way.
5. On 401/403, `lib/api.ts` clears the session. Don't swallow these errors.
6. Validate every form with zod (`utils/Schemas.ts`) before calling the API.
7. Uploads go only through API-issued presigned URLs. The client never holds AWS credentials. Max file size is 400MB (`fileMaxSize`), chunks are 5MB.
8. Remote images: only hosts in `next.config.ts` `images.remotePatterns`. Adding a host is a TRD change. Image Optimization is billed per transformation (Vercel Hobby: 5K/month), so `next.config.ts` keeps `minimumCacheTTL` 31 days, `deviceSizes` ≤ 1920, `qualities: [75]`, `formats: ['image/webp']`. Use `unoptimized` for icons < 10 KB, GIFs and YouTube thumbnails, and give every `fill` / full-width image a real `sizes`. Don't use a `quality` other than 75 (it returns 400).
9. Don't log user objects or tokens (`console.log` of auth responses exists — don't add more).
10. Site on/off switch (`proxy.ts`, Website switch `clientEnabled` only) must **fail open**: no URL, timeout (1.5 s), error or non-`false` answer → site stays on. It strips incoming `x-project-control-message` / `x-project-control-off` headers (only the proxy sets them). Site on → `/unavailable` 307 → `/`. Off → 503 + `Retry-After` + `X-Robots-Tag: noindex, nofollow`.

## Quality gates
| Gate | Command | Baseline 2026-11-12 |
|---|---|---|
| Types | `pnpm exec tsc --noEmit` | ✅ pass |
| Lint | `pnpm lint` (also runs on husky pre-commit) | ✅ pass |
| Tests | none — no test runner installed | n/a |
| Build | `pnpm build` (pre-push hook is commented out) | run before every release |
| Browser check | `pnpm dev` → affected routes at 390px and desktop; check the console for errors | manual |
