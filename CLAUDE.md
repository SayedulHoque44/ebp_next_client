# CLAUDE.md — EBP Next Client

Easy Bangla Patente: Italian driving-licence theory course for Bengali speakers (public site + student dashboard + admin panel). **Shape A — frontend only** (Next.js 16 App Router on Vercel) consuming an external REST API (`NEXT_PUBLIC_API_URL`, separate repo). **This is LIVE PRODUCTION — be careful.**

## Before every task — load only the context you need (automatic)
The user will not name docs. Decide from the task, and read each doc once per session. **Always read `docs/06_Plan.md`.** Then:

| Task touches… | Read |
|---|---|
| new feature / "should we build X?" | `docs/01_PRD.md` (check Non-Goals first) |
| pages, routes, navigation, buttons, forms, flows, loading/empty/error states | `docs/02_AppFlow.md` |
| styling, layout, colors, fonts, spacing, animation, components | `docs/03_UI_Spec.md` |
| dependencies, folders, API endpoints, env vars, security, deploy, commands | `docs/04_TRD.md` |
| data fields, interfaces, stores, localStorage, login/sessions/permissions | `docs/05_Schema.md` |
| tiny edit (typo, copy, one-line fix) | nothing else — open the file directly |

Mixed task → read every matching doc. Unsure where code lives → the 04_TRD folder structure. Docs are the source of truth: if code and docs disagree, **stop and report**. Save tokens: go straight to the files the docs point to, and don't scan the whole repo. When the topic changes or the session gets long, suggest `/clear` (new topic) or `/compact` (same topic) in one line.

## After every completed task (automatic)
1. Run the relevant quality gates (below).
2. Update `docs/06_Plan.md`: tick the step (or add a ticked step) plus a dated Changelog line. Add any discovered work as unchecked steps.
3. If routes/screens, tokens, dependencies, API shapes, security or the project shape changed → update the matching doc briefly. Tiny edits need no doc update.

## Hard rules
- Never print, log or commit secrets. `.env*` files are gitignored; refer to variable names only. `NEXT_PUBLIC_*` values are public.
- Never invent business facts (prices, stats, testimonials) — use `[TBD by owner]`.
- The stack is locked (04_TRD). No new or upgraded dependency without updating 04_TRD first. TanStack Query is **v4**.
- **Never rename routes/folders** (`propile`, `adminManagment`, `YTFreeVideo` etc. are live URLs).
- Security model: the API is the only real auth boundary. Client guards (`PrivateRoute`, `AdminRoute`, `PaidOnlyRoute`, `useIsLocked`) are UX. The token is in localStorage → no unsanitised HTML.
- Data safety: the client has no DB. Never call admin DELETE endpoints in testing against the production API.
- Feature pattern: `features/<Domain>/{interface,apis,hooks}` → `components/features/<Page>/` → `app/.../page.tsx` (metadata + one feature component).
- Toasts via `utils/toast.ts`. Styles via tokens in `styles/globals.css` — no new raw hex.
- Ask before destructive actions (deleting files, git history, `git mv` of folders, force push, env changes). Commit only when asked.

## Commands (pnpm)
| Task | Command |
|---|---|
| Dev | `pnpm dev` |
| Types | `pnpm exec tsc --noEmit` |
| Lint | `pnpm lint` (husky pre-commit) |
| Tests | none configured |
| Build | `pnpm build` |
| Seed | n/a — no DB in this repo |

## Environment notes
- Windows 11, VS Code, Git Bash/PowerShell. Windows file paths are case-insensitive but Vercel's Linux build is not — watch import casing (`features/Auth` vs git's `features/auth`, see 06_Plan 4.6).
- `.env` points at the API in use. Assume it is **production** unless told otherwise.
