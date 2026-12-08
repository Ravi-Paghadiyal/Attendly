"use client";

import { LogOut, RefreshCw, Sparkles } from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";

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
    <header className="theme-card flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:flex-nowrap sm:px-5 sm:py-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="theme-heading truncate text-base font-black tracking-tight text-[var(--text-primary)] sm:text-lg">
            {studentName}
          </h1>
          {isDemo && (
            <span className="theme-pill theme-mono inline-flex shrink-0 items-center gap-1 bg-[var(--accent-bg)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
              <Sparkles className="h-3 w-3" />
              DEMO
            </span>
          )}
        </div>
        {studentSubtitle && (
          <p className="theme-mono mt-0.5 truncate text-xs text-[var(--text-muted)]">
            {studentSubtitle}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeSelector />

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing || isLoggingOut}
          aria-label="Refresh attendance"
          title="Refresh attendance"
          className="theme-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          className="theme-btn-primary theme-mono inline-flex h-9 cursor-pointer items-center gap-1.5 px-3 text-xs font-bold uppercase tracking-wider focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
