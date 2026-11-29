# 01 — Product Requirements (EBP Next Client)

**Status:** built — live in production (Vercel project `ebp-next-client`). Documentation written retroactively on 2026-11-12 from the code.
**Project shape:** **A — Frontend only.** Next.js 16 App Router site/SPA. No own backend, no DB, no API routes. All data comes from an external REST API (`NEXT_PUBLIC_API_URL`) maintained in a separate repo.

## Assumptions
1. The backend API is a separate project (not in this repo). Its contract here is **inferred from client code** (`features/*/apis`). Response objects have Mongo-style `_id`/`__v`, so it is likely MongoDB — not verified.
2. "Easy Bangla Patente" (EBP) teaches the Italian driving-licence theory exam (patente) to Bengali speakers. Taken from page metadata/copy.
3. Payments happen **outside** the app. An admin sets `paymentStatus` and course times manually in User Management.
4. The mobile apps linked at `/App/1` and `/App/2` are separate products. This repo only shows their landing pages.
5. Business numbers shown on the site (e.g. `STATS` in `constants/ui_constent.tsx`) are owner-provided marketing copy. They are not measured by this app.

## Product overview
- **Public marketing site:** home (hero, course info, intro video, YT feedback, free YT videos, latest blogs, poster, founder), blogs, feedback videos, free YouTube videos, app landing pages, privacy policy.
- **Student dashboard** (`/dashboard/*`, login required): exam simulation, quiz per argument/topic, error review, theory + quiz, quiz search, course videos, private videos, books (PDF), QNA PDFs, quiz book, trucchi (tips), student notes.
- **Admin panel** (`/dashboard/adminManagment/*`, role `Admin`): users, blogs, quiz content (arguments → topics → quizzes, theory), quiz figures/images, universal content (videos/books/notes/YT), system settings (posters, URLs, social).

## Core problems
1. Bengali-speaking students in Italy struggle with the Italian-language theory exam.
2. They need practice in the real exam format (true/false quizzes, 30-question simulations) with Bengali help (translation, text-to-speech).
3. The course owner needs to manage paid access, course duration, device logins and content without a developer.

## Personas
| Persona | Who | Needs |
|---|---|---|
| Visitor | Prospective student, not logged in | Understand the course, see proof (feedback), free videos, contact/buy |
| Student (unpaid) | Registered, `paymentStatus ≠ paid` or not `Active` | Log in, see the dashboard, limited/locked content, prompt to buy |
| Student (paid) | `status = Active` + `paymentStatus = paid` | Full quizzes, videos, books, progress tracking |
| Passed student | `status = Passed` | Blocked from paid areas ("already passed") |
| Admin | `role = Admin` | Manage users, payments, course times, devices, all content |

## MVP user stories (built)
**Visitor (V)**
- V1 Can read home, blogs, a single blog, feedback, free YT videos, app pages and privacy policy without logging in.
- V2 Can register with name, 10-digit phone, city and a 4–6 digit PIN (`registerSchema`).

**Student (S)**
- S1 Can log in with phone + PIN. Device info (user agent) is sent with the request.
- S2 Is redirected to `/login` when there is no token or the token is rejected (401/403).
- S3 Can take a 30-question random exam simulation (`/dashboard/simulazioneEsame`).
- S4 Can pick arguments → topics and play quizzes for them (`/quizPerArgument` → `/topicSelection`).
- S5 Can review previously wrong answers (`/ripassoErrori`).
- S6 Can study theory per argument/topic and play its quizzes (`/theory/*`).
- S7 Can search quizzes (`/cerca`).
- S8 (paid) Can watch course videos by part, and resume from the saved position (`/courseVideo/[partId]/part`).
- S9 (paid) Can open PDF books and QNA PDFs.
- S10 Can see their own profile, course time and devices (`/propile/[id]`).
- S11 Sees locked UI when unpaid (`useIsLocked`).

**Admin (A)**
- A1 Can list/search/filter users, edit profile/payment/status/PIN, set or delete course times, delete users, log a user out of all devices.
- A2 Can CRUD blogs (type Announcement/Congratulate/Blog, pin).
- A3 Can CRUD arguments, topics (with theory, images, video), and quizzes (question, true/false answer, image, audio).
- A4 Can CRUD quiz figures (images uploaded to S3 via presigned URLs).
- A5 Can CRUD universal content and its sub-content (course videos, books, notes, trucchi, feedback/YT videos).
- A6 Can edit system records (posters, redirect URLs, social media, ads).

## Success metrics
| Metric | Target |
|---|---|
| Production build passes (`pnpm build`) | 100% of deploys |
| Lint + type check clean | 0 errors before every commit |
| Core Web Vitals on public pages | [TBD by owner] |
| Paid-student conversion / pass rate | [TBD by owner] — not measured in this app |

## Out of Scope / Non-Goals
The agent must NOT build these without first changing this file:
1. A backend, API routes, server actions, or a database inside this repo.
2. In-app payment/checkout. Payment status is set manually by an admin.
3. Changing the auth model (phone + PIN, device-bound login, token in localStorage) — the API and mobile apps depend on it.
4. Renaming existing routes. URLs are live and indexed. Misspelled folders (`propile`, `adminManagment`, `Theroy`) stay as they are.
5. A dark theme for public pages (they are light-only by design).
6. Swapping the core libraries (antd, TanStack Query v4, Zustand, Tailwind v4) — see 04_TRD.md.
7. Multi-language i18n framework. Copy is mixed Bengali/English/Italian on purpose.
