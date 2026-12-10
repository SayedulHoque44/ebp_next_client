import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * "Service temporarily unavailable" page — one self-contained file.
 * Next.js App Router + Tailwind CSS only (default palette), no project imports.
 * Copy this file to `app/unavailable/page.tsx` in any Next.js + Tailwind project.
 *
 * Server component, works without JavaScript: "Try again" is a link to the
 * current URL (href=""), so it reloads whatever address the visitor is on.
 *
 * Works together with proxy.ts (site on/off switch):
 * - proxy.ts shows this page only while the site is switched off and marks the
 *   request with x-project-control-off: 1. Without that mark (site on, or a
 *   visitor typing /unavailable) the page redirects to the homepage.
 * - proxy.ts passes the admin's message in x-project-control-message;
 *   without it, MESSAGE below is used.
 */

export const metadata: Metadata = {
  title: "Temporarily Unavailable",
  description: "This service is temporarily unavailable.",
  robots: { index: false, follow: false },
};

// Optional default extra line (e.g. "We'll be back at 10:00 AM."). null = hidden.
const MESSAGE: string | null = null;

async function getMessage(requestHeaders: Headers) {
  const raw = requestHeaders.get("x-project-control-message");
  if (!raw) return MESSAGE;
  try {
    return decodeURIComponent(raw).slice(0, 300);
  } catch {
    return MESSAGE;
  }
}

export default async function UnavailablePage() {
  const requestHeaders = await headers();
  // Site is on (or proxy.ts isn't installed): nothing is unavailable, go home
  if (requestHeaders.get("x-project-control-off") !== "1") redirect("/");
  const message = await getMessage(requestHeaders);
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-gray-50 px-6 py-16">
      <section className="w-full max-w-md text-center">
        {/* icon */}
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gray-200 bg-white shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 text-gray-700"
            aria-hidden="true"
          >
            <path d="M12 2v6" />
            <path d="M6.3 6.3a8 8 0 1 0 11.4 0" />
          </svg>
        </div>

        {/* status */}
        <p className="mt-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Temporarily unavailable
        </p>

        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
          We&apos;ll be back soon
        </h1>

        <p className="mt-4 text-balance text-base leading-relaxed text-gray-600">
          This service is currently unavailable. Please try again later.
        </p>

        {message ? (
          <p className="mx-auto mt-6 max-w-sm rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 shadow-sm">
            {message}
          </p>
        ) : null}

        <a
          href=""
          className="mt-10 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 3v6h-6" />
          </svg>
          Try again
        </a>
      </section>
    </main>
  );
}
