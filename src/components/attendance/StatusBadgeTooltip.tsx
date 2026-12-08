"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import type { AttendanceRecord } from "@/types/attendance";

interface StatusBadgeTooltipProps {
  record: AttendanceRecord;
  subjectCode: string;
}

interface PopoverCoords {
  top: number;
  left: number;
  placement: "top" | "bottom";
}

export function StatusBadgeTooltip({
  record,
  subjectCode,
}: StatusBadgeTooltipProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedPopoverWidth = 240;
    const margin = 12;

    const placeBelow = rect.top < 150;
    const rawCenterX = rect.left + rect.width / 2;
    const clampedLeft = Math.min(
      Math.max(rawCenterX, estimatedPopoverWidth / 2 + margin),
      window.innerWidth - estimatedPopoverWidth / 2 - margin
    );

    setCoords({
      top: placeBelow ? rect.bottom + 8 : rect.top - 8,
      left: clampedLeft,
      placement: placeBelow ? "bottom" : "top",
    });
  }, []);

  const openPopover = useCallback(
    (pin: boolean) => {
      updatePosition();
      setIsOpen(true);
      if (pin) setIsPinned(true);
    },
    [updatePosition]
  );

  const closePopover = useCallback(() => {
    setIsOpen(false);
    setIsPinned(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleReposition = () => updatePosition();
    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        containerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      closePopover();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closePopover();
      }
    };

    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    document.addEventListener("pointerdown", handlePointerDownOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, updatePosition, closePopover]);

  return (
    <span ref={containerRef} className="relative inline-flex items-center">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            openPopover(false);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && !isPinned) {
            setIsOpen(false);
          }
        }}
        onFocus={() => openPopover(false)}
        onBlur={() => {
          if (!isPinned) {
            setIsOpen(false);
          }
        }}
        onClick={() => {
          if (isOpen && isPinned) {
            closePopover();
          } else {
            openPopover(true);
          }
        }}
        aria-label={`${subjectCode}: ${
          record.isPresent ? "Present" : "Absent"
        } on ${record.date} (${record.from} - ${record.to}) - ${record.topic}`}
        style={{
          borderRadius: "var(--radius-control)",
          backgroundColor: isOpen ? "var(--accent-bg)" : "transparent",
          borderColor: isOpen ? "var(--border-color)" : "transparent",
          boxShadow: isOpen ? "var(--shadow-control)" : "none",
        }}
        className="inline-flex h-8 w-8 touch-manipulation cursor-pointer items-center justify-center border text-base leading-none transition-all duration-100 hover:scale-105 hover:bg-[var(--accent-hover-bg)] focus:outline-none sm:h-7 sm:w-7"
      >
        <span aria-hidden="true">{record.isPresent ? "🅿️" : "🆎"}</span>
      </button>

      {isOpen && coords && (
        <div
          ref={popoverRef}
          role="tooltip"
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transform:
              coords.placement === "top"
                ? "translate(-50%, -100%)"
                : "translate(-50%, 0)",
          }}
          className="theme-card fixed z-50 w-[240px] p-3 text-left"
        >
          <div
            className="flex items-center justify-between gap-2 pb-2"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <span
              className="theme-pill theme-mono inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold uppercase"
              style={{
                backgroundColor: record.isPresent
                  ? "var(--safe-bg)"
                  : "var(--danger-bg)",
                color: record.isPresent
                  ? "var(--safe-text)"
                  : "var(--danger-text)",
              }}
            >
              <span aria-hidden="true">{record.isPresent ? "🅿️" : "🆎"}</span>
              <span>{record.isPresent ? "Present" : "Absent"}</span>
            </span>

            <span className="theme-pill theme-mono bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--text-primary)]">
              {subjectCode}
            </span>
          </div>

          <div className="theme-mono mt-2 flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)] tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[var(--text-primary)]" />
            <span>
              {record.from} - {record.to} IST
            </span>
          </div>

          <p className="mt-1.5 text-xs leading-snug font-semibold text-[var(--text-primary)]">
            {record.topic}
          </p>
        </div>
      )}
    </span>
  );
}
