"use client";

import { LogOut, RefreshCw, Sparkles } from "lucide-react";

interface StudentHeaderProps {
  studentName: string;
  studentSubtitle?: string;
  isDemo: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  isRefreshing?: boolean;
  isLoggingOut?: boolean;
}

export function StudentHeader({
  studentName,
  studentSubtitle,
  isDemo,
  onRefresh,
  onLogout,
  isRefreshing = false,
  isLoggingOut = false,
}: StudentHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {studentName}
          </h1>
          {isDemo && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              <Sparkles className="h-3 w-3 text-emerald-600" />
              Demo
            </span>
          )}
        </div>
        {studentSubtitle && (
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {studentSubtitle}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing || isLoggingOut}
          aria-label="Refresh attendance"
          title="Refresh attendance"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5 text-slate-500" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
