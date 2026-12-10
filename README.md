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
