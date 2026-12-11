import { NextResponse, type NextRequest } from "next/server";

/**
 * Site on/off switch (Project Control).
 *
 * Reads the status URL from the agency admin (env PROJECT_CONTROL_URL) and,
 * while the Website switch (clientEnabled) is off, shows /unavailable with a
 * 503. The Server switch does not affect this site (the API blocks itself).
 * Portable: copy this file + app/unavailable/page.tsx to any Next.js 16 site.
 *
 * Safety: it FAILS OPEN. No URL, a timeout, an error or an unexpected answer
 * all keep the site on, so a problem on the agency side never takes this
 * site down.
 */

const STATUS_URL = process.env.PROJECT_CONTROL_URL;
const TIMEOUT_MS = 1500;
const CACHE_MS = 60_000; // a toggle reaches the site within ~1 minute
const FAILURE_CACHE_MS = 30_000; // don't retry a failing status URL on every request
const MESSAGE_HEADER = "x-project-control-message";
// Tells /unavailable the site really is off (otherwise it redirects home)
const OFF_HEADER = "x-project-control-off";

type TStatus = { off: boolean; message: string | null };

const ON: TStatus = { off: false, message: null };
let cached: { status: TStatus; expires: number } | null = null;
let inflight: Promise<TStatus> | null = null;

async function fetchStatus(url: string): Promise<{ status: TStatus; ttl: number }> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return { status: ON, ttl: FAILURE_CACHE_MS };
    const body = await response.json();
    const data = body?.data;
    // Only the Website switch matters here (the Server switch is handled by
    // the API itself). Only an explicit `false` turns the site off.
    const off = data?.clientEnabled === false;
    const message = typeof data?.message === "string" && data.message.trim() ? data.message.trim().slice(0, 300) : null;
    return { status: { off, message }, ttl: CACHE_MS };
  } catch {
    return { status: ON, ttl: FAILURE_CACHE_MS };
  }
}

async function getStatus(url: string): Promise<TStatus> {
  if (cached && cached.expires > Date.now()) return cached.status;
  // One shared request when many visitors arrive at once
  inflight ??= fetchStatus(url)
    .then(({ status, ttl }) => {
      cached = { status, expires: Date.now() + ttl };
      return status;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export async function proxy(request: NextRequest) {
  // Never trust these headers when the browser sends them
  const headers = new Headers(request.headers);
  headers.delete(MESSAGE_HEADER);
  headers.delete(OFF_HEADER);

  const status = STATUS_URL ? await getStatus(STATUS_URL) : ON;

  if (!status.off) {
    // Site is on: /unavailable has nothing to show, send visitors home
    if (request.nextUrl.pathname === "/unavailable") {
      return NextResponse.redirect(new URL("/", request.url), 307);
    }
    return NextResponse.next({ request: { headers } });
  }

  headers.set(OFF_HEADER, "1");
  if (status.message) headers.set(MESSAGE_HEADER, encodeURIComponent(status.message));
  const url = request.nextUrl.clone();
  url.pathname = "/unavailable";
  url.search = "";

  return NextResponse.rewrite(url, {
    status: 503,
    headers: {
      "Retry-After": "300",
      "Cache-Control": "no-store",
      // Never index the unavailable page (503 already tells Google "come back later")
      "X-Robots-Tag": "noindex, nofollow",
    },
    request: { headers },
  });
}

export const config = {
  // Pages only: skip Next internals and any file with an extension
  // (images, icons, robots.txt, sitemap.xml, etc.)
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
