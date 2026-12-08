"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";
import { THEMES } from "@/lib/themes";
import { useTheme } from "./ThemeProvider";

interface ThemeSelectorProps {
  compact?: boolean;
}

export function ThemeSelector({ compact = false }: ThemeSelectorProps) {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeTheme = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && containerRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Change theme (current: ${activeTheme.name})`}
        title={`Theme: ${activeTheme.name}`}
        className="theme-btn theme-mono inline-flex h-9 cursor-pointer items-center gap-1.5 bg-[var(--bg-surface)] px-2.5 text-xs font-bold text-[var(--text-primary)] focus:outline-none"
      >
        <Palette className="h-3.5 w-3.5 shrink-0" />
        {!compact && (
          <span className="hidden sm:inline">{activeTheme.name}</span>
        )}
        <span className="flex items-center -space-x-1">
          {activeTheme.swatches.map((hex, i) => (
            <span
              key={i}
              className="inline-block h-2.5 w-2.5 border border-[var(--border-color)]"
              style={{
                backgroundColor: hex,
                borderRadius: "var(--radius-pill)",
              }}
            />
          ))}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Select theme"
          className="theme-card-lg absolute right-0 z-50 mt-2 w-60 p-1.5"
        >
          <div className="theme-mono px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Select Theme
          </div>

          <div className="mt-1 space-y-1">
            {THEMES.map((option) => {
              const isSelected = option.id === theme;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setTheme(option.id);
                    setIsOpen(false);
                  }}
                  style={{
                    borderRadius: "var(--radius-control)",
                    backgroundColor: isSelected
                      ? "var(--accent-bg)"
                      : "transparent",
                    color: isSelected
                      ? "var(--accent-text)"
                      : "var(--text-primary)",
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-hover)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        {option.swatches.map((hex, idx) => (
                          <span
                            key={idx}
                            className="inline-block h-3 w-3 border border-[var(--border-color)]"
                            style={{
                              backgroundColor: hex,
                              borderRadius: "var(--radius-pill)",
                            }}
                          />
                        ))}
                      </span>
                      <span className="theme-mono text-xs font-bold">
                        {option.name}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                      {option.description}
                    </p>
                  </div>

                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
