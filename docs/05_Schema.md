# 05 — Data & Schema

**Data situation:** this repo has **no database**. Persistent data lives behind the external EBP REST API (separate repo, MongoDB-style `_id`/`__v`, not verified). This document covers (1) the **API data shapes the client consumes** (source: `features/*/interface/*.ts`), and (2) the **client state model** (stores, localStorage, URL state). If the API changes a field, update the interface file and this doc together.

## Enumerations
| Name | Values | Source |
|---|---|---|
| `role` | `"Admin"` · other values (students, e.g. `"user"` — [TBD confirm with API]) | `IUser.role` |
| `status` | `"Active"` · `"Inactive"` · `"Passed"` | `IUser.status`, `PaidOnlyRoute` |
| `paymentStatus` | `"paid"` · `"unPaid"` | `IUser.paymentStatus` |
| `BlogType` | `"Announcement"` · `"Congratulate"` · `"Blog"` | `blog.interface.ts` |
| `contentType` | `Trucchi` · `PatenteBook` · `STDNotes` · `CourseVideo` · `FeedbackVideo` · `YTFreeVideo` | `constants/ui_constent.tsx` `contentTypeObj` |

## API shapes (as typed in the client)
Common: `_id: string`, `createdAt`/`updatedAt` as ISO strings, `isDeleted` = soft delete (the API filters it).

### User (`IUser`)
| Field | Type | Notes |
|---|---|---|
| name, phone, city, email | string | phone is 10 digits (zod) |
| pin? | number | **private** — only returned by `GET /users/:id` to Admins (shown on the admin profile card). Not in getMe/login. Change only via `PATCH /users/:id/pin` |
| role, status, paymentStatus | enum | drive every gate |
| group, note, paymantNote | string | admin notes (`paymantNote` spelling is from the API) |
| propileImageUrl, photoURL | string | |
| deviceLogin | any[] | device-bound sessions; admin can clear them |
| logInAttempt | number | |
| courseTimes | `IUserCourse[]` | |

### CourseTime (`IUserCourse`)
`userId` → User · `startDate`, `endDate` ISO · `durationInMonths` number · `status` string.

### Argument → Topic → Quiz
| Shape | Fields |
|---|---|
| `IArgument` | title, image (QuizImage \| id), totalQuizzes, isDeleted |
| `ITopic` | title, theory (text), videoUrl, image, theoryImages[], argumentId → Argument (populated), totalQuizzes, isDeleted |
| `IQuiz` | argumentId, ArgTopicId → Topic \| id, question, answer (string, true/false style), image, authorAudio (URL), isDeleted |
| `IUserPlayedQuiz` | userId, quizId → Quiz \| id, givenAnswer, isCorrect, playedCount |
| Quiz statistics | totalQuizzes, totalPlayedCount, totalCorrectQuizzes, totalinCorrectQuizzes, remainingQuizzes, completionPercentage, accuracyPercentage |

### Content
| Shape | Fields |
|---|---|
| `IQuizImage` | figure (label/number), imageUrl (CDN) |
| `IBlog` | title, imageUrl, description, type: BlogType, tags (string), pin (bool) |
| `IUniContent` | title, description, imageUrl, contentType (enum) |
| `ISubContent` | RefId → UniContent, index (order), title, url, info?, description, imageUrl |
| `ICourseVideo` | title, url, videoLink?, partId? |
| `IQnaPdf` | title, link |
| `IYTVideo` | loosely typed (`[key]: any`) — [TBD tighten from API] |
| `ISystem` | title, description, category, ads[], posters[{name,status,url}], redirect_url[{name,url}], social_media[{name,url}] |

## Relationships
```
User 1─* CourseTime
User 1─* UserPlayedQuiz *─1 Quiz
Argument 1─* Topic 1─* Quiz
Argument/Topic/Quiz *─1 QuizImage (image); Topic *─* QuizImage (theoryImages)
UniContent 1─* SubContent (RefId, ordered by index)
CourseVideo *─1 part (partId = SubContent/UniContent id)
```
Integrity and cascade rules (deleting an Argument → Topics/Quizzes? a User → CourseTimes/PlayedQuizzes?) are **decided by the API** — [TBD by owner/API repo]. The client only refetches after a delete.

## Client state model
| Store / key | Where | Persisted | Contents |
|---|---|---|---|
| `useAuthStore` | `features/Auth/store/useAuthStore.ts` | localStorage `EBP_CLIENT_AUTH_STORE` (**only `accessToken`**) | user, accessToken, isLoading, hasHydrated |
| `useSettings` | `features/User/store/user.store.ts` | localStorage `ebp-player-settings` | autoplay, autonext, autoskip, theater, playbackRate |
| `useUserUXSetting` | same file | no (memory) | uniContentSelect, pinnedBlogShown |
| Course progress | `features/CourseVideo/store/courseProgress.store.ts` | localStorage `ebp-course-progress:<userId>:<partId>` | per-lesson watch position |
| Pinned blog | `Home/common/PinnedBlogWrapper.tsx` | localStorage `ebp_pinned_blog_shown_id` | last shown pinned blog id |
| Server cache | TanStack Query | memory | key `["getMe-user"]` for the session user; other keys per feature hook; staleTime 60s |
| URL state | query strings | — | e.g. `contentManagment/single?…`, pagination/search in list pages |
No cookies are set by the client.

## Auth flow
1. `/login`: zod-validates phone (10 digits) and PIN, then `POST /users/login {phone, pin, deviceInfo: navigator.userAgent}`.
2. Success → `data.token` is stored in Zustand (persisted to localStorage) and `["getMe-user"]` is refetched. Then push to `/dashboard`.
3. On app load: the store rehydrates. If there is a token, `isLoading=true`, then `POST users/getMe {deviceInfo}` (retry 2) → `setUser`.
4. Every request: the axios interceptor sets `Authorization: <token>` (raw, no `Bearer`).
5. Revocation: any 401/403 → toast → clear token + user → `window.location = /login`. Admin "log out all devices" (`PATCH /users/device/deleteDevices`) invalidates tokens on the server side. Logout clears the store and query cache on the client. There is no logout API call.
6. No refresh token (that code is commented out in `lib/api.ts` and `auth.api.ts`).

## Authorization matrix
Client gates come from `providers/*Route.tsx` and `useIsLocked`. The **API must enforce the same rules** — there is no RLS here.

| Resource / action | Visitor | Student unpaid | Student paid (Active+paid) | Passed | Admin |
|---|---|---|---|---|---|
| Public pages, blogs, free YT | read | read | read | read | read |
| Dashboard shell | — | read | read | read | read |
| Quizzes / simulation / theory | — | locked UI | play | locked UI | play |
| Course videos, PDF book, QNA PDF | — | blocked | read | blocked | read |
| Own profile | — | read | read | read | read/edit |
| Users, course times, devices | — | — | — | — | CRUD |
| Blogs, quiz content, images, UniContent, System | read public parts | — | — | — | CRUD |
