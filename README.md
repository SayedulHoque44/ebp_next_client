## Site on/off switch (Project Control)

This site can be switched off and on from the agency admin (**Admin →
Project control**). While off, every page shows `app/unavailable/page.tsx`
("We'll be back soon", HTTP 503, not indexed); when on, `/unavailable`
redirects to the homepage. Changes reach the site within about a minute.

Files: `proxy.ts` (checks the status, fails open) + `app/unavailable/page.tsx`.
Setting: `PROJECT_CONTROL_URL` (server-only; empty = switch disabled).

To use it on another client site:

| # | What | Where it goes in the other project |
| --- | --- | --- |
| 1 | `app/unavailable/page.tsx` | `app/unavailable/page.tsx` |
| 2 | `proxy.ts` | Project root, next to `package.json` (with a `src/` folder: `src/proxy.ts`) |
| 3 | Environment variable `PROJECT_CONTROL_URL` = URL copied from agency Admin → Project control | That site's Vercel project → Settings → Environment Variables (Production), then **redeploy** |

- Both files are needed (the page alone just redirects home).
- Next 15 or older: name it `middleware.ts` and export `middleware` instead of `proxy`.
- Existing `middleware.ts` / `proxy.ts`: merge, don't overwrite.
- Tailwind v3: `content` must include `./app/**/*.{ts,tsx}`.
- Test: copied URL shows `"clientEnabled":true` → `/unavailable` redirects home → switch off, wait ~1 min, refresh → unavailable page → switch on.

## Setup Process

- Inital a empty next.js
- setup providers
- Auth providers with usefull hooks + basic apis
- Tanstack query
- after provider setup build and run with fresh
- font setup as needed
- setup custom tailwind extend classes if need

### TODO

- Add bearer in token req with server keep mind also react project - But Apps issue , app also need to change
  -import Swal from "sweetalert2"; find any alternative
  -import toast from "react-hot-toast"; replace with sooner
- in argument and topic single data retirve use query of them single featch of them instead of use navigation state on both react and next.js implementended then in all topic or argument query reduce the size of data all data dont need on their
- Pinned Blog not showing in HomePage

## TODO DONE!

- profile page -> Additional Information + Account Details design not same as previos - DONE!
- thouh its paid uses when try to open trucci book it redirect to dashboard - DONE!

### Migration preocess important notes

- Initially keep all things same just copy paste setup then try to run properly all things exact same as prev app, its also help to debug by following prev app code

### Error

- antd Drawer width is deprecated please use size instead - single blog view

### prompt

- here this Component split as much possible for Server-rendering and Optimizations code and clean code and reduce Repetition for better renderation boost and fast, best way Optimizations and keep mind nothing should be break logic or design carefull. my main foucs of spliting is make as much possible server side rendaring and SEO friendly add seo boost


## Imags trasformation setup promopt for prevent images transformation for vercel
Goal: cut Vercel Image Optimization usage (billed per transformation; Hobby = 5K/month) in this Next.js project without breaking anything. It may be a live production project, so be careful: minimal, reversible changes; no dependency changes; no visual changes; don't commit or deploy unless I ask.

Reference: https://vercel.com/docs/image-optimization/managing-image-optimization-costs
How transformations happen: each unique source × width × quality × format is a separate transformation. It is transformed again every time its cache expires (on a cache MISS or STALE). For remote images, the cache lives for max(source Cache-Control max-age, images.minimumCacheTTL). Next 16 defaults minimumCacheTTL to 4 hours, so if the image host sends no Cache-Control header, every variant is transformed again every 4 h.

PHASE 1: AUDIT ONLY (change nothing, then show me a plan and wait for my approval)
1. Read next.config.* (the images block) and check the Next.js version in package.json.
2. Find every `next/image` use across the WHOLE repo, including constants/, lib/, hooks/ and app/, excluding node_modules and .next. For each one, note: src type (static import, /public path, remote URL, URL from the API/DB), width/height, fill, sizes, quality, unoptimized, priority.
3. List files that are never imported (dead code); don't count them.
4. Note which images already avoid the optimizer (plain <img>, antd Image, unoptimized).
5. Check the cache headers of each remote image host: `curl -sI <sample image URL>` → Cache-Control / Content-Length.
6. List local images in public/ with their file sizes.
7. Flag:
   - fill images without `sizes` (treated as 100vw, so they request huge widths)
   - wide fixed widths (≥1000) without `sizes`
   - YouTube or other already-compressed CDN thumbnails
   - icons under 10 KB, SVGs, and GIFs that go through the optimizer
   - any `quality` other than 75
   - remote `src` values that change per render (timestamps or query strings)
8. Check how uploads are named (unique or timestamped keys vs overwriting the same URL). This decides whether a long cache TTL is safe.

PHASE 2: CHANGES (only after I approve)
A. next.config images:
   - minimumCacheTTL: 2678400 (31 days). Only if replaced images get new URLs. Add a comment explaining why.
   - deviceSizes: [640, 828, 1080, 1200, 1920]
   - imageSizes: [32, 48, 64, 96, 128, 256, 384]
   - qualities: [75], unless the code uses other quality values; then include those
   - formats: ["image/webp"]
   - Don't remove remotePatterns hosts or add `search: ''` unless you've confirmed no database/API-stored URL uses them. Those URLs aren't visible in the code, and getting this wrong shows broken images.
B. Add `unoptimized` to: YouTube thumbnails, local icons under 10 KB, GIFs, SVGs. Keep large photos and large remote images optimized: unoptimized would send the full-size file.
C. Add a correct `sizes` to every `fill` or full-width image, based on the real layout (grid columns, container max-width).
D. Make edits as single inserted lines. Use a script that asserts each target line matches exactly once and doesn't already have the prop. Do a dry run first.

PHASE 3: VERIFY
- Type check, lint, and a full production build must pass.
- Run `next start` locally:
  - `/_next/image?url=<remote>&w=640&q=75` → 200 with `Cache-Control: max-age=2678400`
  - w=3840 or a disallowed q → 400 (expected)
  - the page HTML shows the unoptimized icons served from `/_next/static/media` or `/assets`
  - no errors in the server log
- Stop the server you started.
- Report: files changed, what you skipped and why, risks, and what I should check on a Vercel preview.
- Afterwards, I compare Vercel → Observability → Image Optimization about a week after deploying. Each image should be transformed only a few times per month.

If the project has a CLAUDE.md or docs, follow their rules and update the plan/changelog docs afterwards.