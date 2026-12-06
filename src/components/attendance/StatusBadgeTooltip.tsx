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
    const estimatedPopoverWidth = 232;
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
        className={`inline-flex h-8 w-8 touch-manipulation cursor-pointer items-center justify-center rounded-md text-base leading-none transition-transform duration-150 hover:scale-110 focus:scale-110 focus:outline-none focus:ring-2 focus:ring-slate-900/15 sm:h-7 sm:w-7 ${
          isOpen ? "bg-slate-100 ring-1 ring-slate-200" : ""
        }`}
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
          className="fixed z-50 w-[232px] rounded-lg border border-slate-200 bg-white p-3 text-left shadow-lg"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                record.isPresent
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              <span aria-hidden="true">{record.isPresent ? "🅿️" : "🆎"}</span>
              <span>{record.isPresent ? "Present" : "Absent"}</span>
            </span>

            <span className="text-[11px] font-medium text-slate-400">
              {subjectCode}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>
              {record.from} - {record.to} IST
            </span>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed font-medium text-slate-900">
            {record.topic}
          </p>
        </div>
      )}
    </span>
  );
}
