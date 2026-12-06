import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <p className="text-xs font-medium text-slate-400 tabular-nums">404</p>
        <h1 className="mt-1 text-base font-semibold text-slate-900">
          Page not found
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          The page you requested does not exist.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
