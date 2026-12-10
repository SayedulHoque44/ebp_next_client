# 02 — App Flow

All route folders are **case-sensitive and live in production — never rename them**. Every page file is a Server Component that exports `metadata` and renders one client feature component from `components/features/...`. Data is fetched **client-side** with TanStack Query, except single-blog `generateMetadata`, which calls the API on the server.

## Route map

### Public (layout: `MainLayouts` = Header + Footer + ScrollToTop; right-click disabled)
| Route | Render / auth | Data source | Notes |
|---|---|---|---|
| `/` | SSR shell + client `HomeClient` | `/blogs`, `/YTVideo`, `/system`, `/UniContent` | `app/page.tsx` wraps `MainLayouts` itself |
| `/blogs` | public | `GET /blogs` (paginated, search) | |
| `/blogs/[id]` | public; server `generateMetadata` | `GET /blogs/:id` | OG/Twitter meta from blog |
| `/feedback` | public | UniContent `FeedbackVideo` + SubContent | |
| `/YTFreeVideo` | public | UniContent `YTFreeVideo` | ⚠ header/footer link to `/YTFreevideo` (case differs) |
| `/App/[id]` | public, static data | `components/features/AppPage/data/apps.data.ts` | ids 1, 2 |
| `/privacy-policy` | public, static | — | |
| `/propile/[id]` | page has no guard; component reads `useAuth()` | `GET /users/:id`, `POST /users/getMe`, `PATCH /users/:id/pin` | profile + admin edit; **Security** section (self or Admin): PIN change — own change asks Current PIN and logs out → `/login` |

### Auth
| Route | Notes |
|---|---|
| `/login` | `noindex`; phone + PIN form → `POST /users/login` → `/dashboard` |
| `/register` | `noindex`; no `layout.tsx` (no Header/Footer) → `POST /users/register` → `/login` |

### Student dashboard (layout: `PrivateRoute` → `DashboardLayout` sidebar → `DashboardWrapper`)
| Route | Extra guard | Main API |
|---|---|---|
| `/dashboard` | — | tiles grid; paid tiles use `paidGurdRoute` |
| `/dashboard/simulazioneEsame` | `useIsLocked` | `GET /Quizzes/random/thirty-quizzes`, `POST /userQuizzes/create` |
| `/dashboard/quizPerArgument` → `/dashboard/topicSelection` | `useIsLocked` | `/arguments`, `POST /argTopics/get-by-argIds`, `POST /Quizzes/random/by-topics-ids` |
| `/dashboard/ripassoErrori` | `useIsLocked` | `GET /userQuizzes`, `/userQuizzes/random-played-quizzes` |
| `/dashboard/theory` → `/theory/argument/[ArgId]` → `/theory/topics/[topicId]`, `/theory/quiz/[topicId]` | `useIsLocked` on items | arguments/topics/quizzes (shared admin components, `isAdmin=false`) |
| `/dashboard/cerca` | `useIsLocked` | `GET /Quizzes?searchTerm` |
| `/dashboard/courseVideo` | `DayPrivateRoute` banner | UniContent `CourseVideo` |
| `/dashboard/courseVideo/[partId]` | `PaidOnlyRoute` | **placeholder page** (heading only) |
| `/dashboard/courseVideo/[partId]/part` | `PaidOnlyRoute` | SubContent / `/CourseVideos/:partId`; progress in localStorage |
| `/dashboard/PrivateVideos` | — | `/YTVideo` |
| `/dashboard/patenteBooks` → `/patenteBooks/PDFBook` | PDFBook: `PaidOnlyRoute` | UniContent `PatenteBook` |
| `/dashboard/QNAPdf` | `PaidOnlyRoute` | `GET /QNAPdf` |
| `/dashboard/quizBook`, `/trucchi`, `/studentNotes` | — | UniContent by type |
| `/dashboard/pages/[uniContentId]` | — | SubContent pages |

### Admin (layout: `AdminManagment` tab bar; sidebar link shown only if `role === "Admin"`)
| Route | Guard | API |
|---|---|---|
| `/dashboard/adminManagment/userManagment` | `AdminRoute` (layout) | `/users`, `/courseTimes`, `/users/device/deleteDevices` |
| `.../blogManagment` | ⚠ none client-side | `/blogs` CRUD |
| `.../quizManagment` (+ `argument/[ArgId]`, `topics/[topicId]`, `quiz/[topicId]`) | ⚠ none | `/arguments`, `/argTopics`, `/Quizzes` CRUD |
| `.../imageManagment` | ⚠ none | `/quizImages` CRUD + S3 upload |
| `.../contentManagment` (+ `single?…`) | ⚠ none | `/UniContent`, `/UniContent/SubContent` |
| `.../uniContent/single` | ⚠ none | duplicate of `contentManagment/single` |
| `.../systemManagment` | ⚠ none | `/system` |

⚠ = client-side guard missing. The API must reject non-admins (see 05_Schema.md authorization).

### Utility
| File | Purpose |
|---|---|
| `app/loading.tsx` | global loading |
| `app/error.tsx`, `app/global-error.tsx` | error boundaries (`components/handler/ErrorPage.tsx`) |
| `app/not-found.tsx` | 404 (`NotFoundPage.tsx`: 404 + message + Go Home and Refresh buttons) |
| `app/unavailable/page.tsx` | "Temporarily unavailable" (single self-contained file), noindex; shown by `proxy.ts` (503) while the agency Project Control switch is off; shows the admin message |
| Redirects | none in `next.config.ts`; no `middleware.ts`/`proxy.ts` |

## Global layout
`app/layout.tsx` (fonts Lexend + Noto Sans Bengali) → `ConditionalProviders` → `MainBody` (`<body>`, `AntdRegistry`) → `Providers` (TanStack `QueryClient` staleTime 60s → `AuthProvider` → `Toaster` from sonner, top-right). `AuthProvider` scrolls to the top on every route change.

## State machines

### Session gate (`PrivateRoute`)
```
[not hydrated] ──hydrate──► token? ──no──► push /login
                              │yes
                              ▼
                        isLoading (getMe) ──error/no user──► push /login
                              │user
                              ▼
                          [render children]
any API 401/403 ─► toast "Session expired" ─► clear token+user ─► window.location=/login
```

### Paid gate (`PaidOnlyRoute` / `paidGurdRoute` / `useIsLocked`)
```
Admin ─────────────────────────────► allow
status=Passed ─────────────────────► toast "already passed" → /dashboard
status=Active & paymentStatus=paid ► allow
status=Active (unpaid) ────────────► toast error → /dashboard
paid but not Active (time expired) ► toast "course time ended" → /dashboard
else ──────────────────────────────► toast "buy the course" → /dashboard
```

### Forms (login, register, admin create/edit — react-hook-form + zod)
```
idle → validating (zod) ─invalid─► field errors
                └valid─► submitting (mutation) ─error─► errorToast(API message) → idle
                                   └success─► successToast → invalidate/refetch query → close modal / navigate
```

### Delete (admin)
```
click delete → confirm (Swal/antd Popconfirm) ─cancel─► idle
                                   └confirm─► DELETE → toast → refetch list
```
There is no unsaved-changes guard. Closing a modal discards its edits.

### Logout
`confirmLogout` → Swal confirm → clear user, token and query cache → toast → push `/`.

## Per-screen states
| State | Implementation |
|---|---|
| Loading | `RootLoader`, `LoaderCircleWithBar`, `components/shared/SkeletonLoader/*`, `react-loading-skeleton` |
| Empty | feature-level (e.g. `BlogEmptyState`, `FeedbackEmptyState`) |
| Error | `errorToast({ error })` shows `response.data.message`; route errors → `app/error.tsx` |
| 404 | `app/not-found.tsx`; blog not found → `BlogNotFound`; app not found → `AppNotFound` |
| Unauthorized | redirect to `/login` (session) or `/dashboard` + toast (paid) |
| Locked (unpaid) | `useIsLocked()` → padlock UI |
| Rate-limited | Not handled specially — falls through to `errorToast` |
| Maintenance | `DayPrivateRoute` overlay for course videos |
