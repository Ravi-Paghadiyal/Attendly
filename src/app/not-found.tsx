import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="theme-card-lg w-full max-w-sm p-6">
        <p className="theme-pill theme-mono inline-block bg-[var(--accent-bg)] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)] tabular-nums">
          404 // NOT FOUND
        </p>
        <h1 className="theme-heading mt-3 text-lg font-black tracking-tight text-[var(--text-primary)]">
          Page Not Found
        </h1>
        <p className="theme-mono mt-1.5 text-xs text-[var(--text-muted)]">
          The requested route does not exist.
        </p>
        <Link
          href="/"
          className="theme-btn-primary theme-mono mt-5 inline-flex items-center px-4 py-2 text-xs font-bold uppercase tracking-wider"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
