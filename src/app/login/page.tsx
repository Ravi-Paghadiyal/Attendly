"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Sparkles,
  Terminal,
} from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStartingDemo, setIsStartingDemo] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter both your college email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/proxy/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || "Sign in failed. Please check your credentials.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while contacting the proxy server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDemoMode() {
    setError(null);
    setIsStartingDemo(true);
    try {
      const response = await fetch("/api/proxy/demo", {
        method: "POST",
      });
      if (!response.ok) {
        setError("Could not start Demo Mode. Please try again.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Unable to start Demo Mode.");
    } finally {
      setIsStartingDemo(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="theme-card flex items-center gap-2 bg-[var(--accent-bg)] px-3.5 py-2 text-[var(--accent-text)]">
            <Terminal className="h-4 w-4 stroke-[2.25]" />
            <span className="theme-mono text-xs font-black uppercase tracking-wider">
              Attendly
            </span>
          </div>

          <ThemeSelector />
        </div>

        <div className="theme-card-lg p-5 sm:p-7">
          <div
            className="mb-6 pb-4"
            style={{
              borderBottom: "var(--border-width) solid var(--border-color)",
            }}
          >
            <h1 className="theme-heading text-xl font-black tracking-tight text-[var(--text-primary)]">
              Sign In
            </h1>
            <p className="theme-mono mt-1 text-xs text-[var(--text-muted)]">
              Connect your college portal or launch instant demo data.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="theme-box mb-5 flex items-start gap-2.5 bg-[var(--danger-bg)] px-3.5 py-2.5 text-xs font-bold text-[var(--danger-text)]"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="theme-mono mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]"
              >
                College Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                disabled={isSubmitting || isStartingDemo}
                className="theme-input theme-mono w-full px-3 py-2.5 text-sm placeholder:text-[var(--text-faint)] disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="theme-mono mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={isSubmitting || isStartingDemo}
                  className="theme-input theme-mono w-full py-2.5 pl-3 pr-11 text-sm placeholder:text-[var(--text-faint)] disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="theme-pill absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer bg-[var(--bg-muted)] p-1.5 text-[var(--text-primary)] hover:bg-[var(--accent-bg)] focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isStartingDemo}
              className="theme-btn-primary theme-mono flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[var(--border-color)]" />
            <span className="theme-mono text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
              OR
            </span>
            <div className="h-px flex-1 bg-[var(--border-color)]" />
          </div>

          <button
            type="button"
            onClick={handleDemoMode}
            disabled={isSubmitting || isStartingDemo}
            className="theme-btn theme-mono flex w-full cursor-pointer items-center justify-center gap-2 bg-[var(--safe-bg)] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[var(--safe-text)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isStartingDemo ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading Demo...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Try Demo Mode
              </>
            )}
          </button>
        </div>

        <p className="theme-mono mt-4 text-center text-[11px] text-[var(--text-muted)]">
          Credentials proxied directly // never stored
        </p>
      </div>
    </main>
  );
}
