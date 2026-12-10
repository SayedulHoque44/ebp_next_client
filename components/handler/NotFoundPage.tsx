"use client";

/**
 * Portable 404 page — Tailwind CSS only (default palette), no project imports.
 * Copy this file into any React + Tailwind project as-is.
 */
const NotFoundPage = () => {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-b from-white via-violet-50 to-white px-6 py-16">
      {/* soft background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-300/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0 h-80 w-80 rounded-full bg-fuchsia-200/30 blur-3xl"
      />

      <section className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-violet-700 shadow-sm backdrop-blur">
          <span className="h-2 w-2 animate-pulse rounded-full bg-violet-600" />
          Error 404
        </span>

        <h1 className="select-none bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 bg-clip-text text-[7rem] font-extrabold leading-none tracking-tight text-transparent sm:text-[10rem]">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-gray-900 sm:text-3xl">
          Something went wrong
        </h2>
        <p className="mt-3 max-w-md text-base text-gray-600 sm:text-lg">
          Page not found. The page you are looking for doesn&apos;t exist or
          may have been moved.
        </p>

        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
          {/* Plain <a> on purpose: keeps this file portable (no next/link). */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-8 text-base font-semibold text-white shadow-lg shadow-violet-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-xl hover:shadow-violet-600/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 active:translate-y-0 sm:w-auto"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5 9.5V21h14V9.5" />
              <path d="M10 21v-6h4v6" />
            </svg>
            Go Home
          </a>
  
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-8 text-base font-semibold text-violet-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-50 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 active:translate-y-0 sm:w-auto"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5 transition-transform duration-500 group-hover:rotate-180"
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            Refresh
          </button>
        </div>
      </section>
    </main>
  );
};

export default NotFoundPage;
