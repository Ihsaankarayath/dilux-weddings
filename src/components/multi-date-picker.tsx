import { useEffect, useMemo, useRef, useState } from "react";

export type WeddingDay = { date: string; event?: string };

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const MAX_DAYS = 10;

function iso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return value;
  return `${d} ${MONTHS[m - 1]!.slice(0, 3)} ${y}`;
}

function todayIso() {
  const now = new Date();
  return iso(now.getFullYear(), now.getMonth(), now.getDate());
}

function datesBetween(a: string, b: string) {
  const start = a <= b ? a : b;
  const end = a <= b ? b : a;
  const out: string[] = [];
  const cursor = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  while (cursor <= last) {
    out.push(iso(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()));
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

export function MultiDatePicker({
  value,
  onChange,
}: {
  value: WeddingDay[];
  onChange: (next: WeddingDay[]) => void;
}) {
  const today = todayIso();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => {
    const first = value[0]?.date ?? today;
    const [y, m] = first.split("-").map(Number);
    return { year: y ?? new Date().getFullYear(), month: (m ?? 1) - 1 };
  });
  const [anchor, setAnchor] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const dragging = useRef(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => new Set(value.map((day) => day.date)), [value]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onUp = () => {
      dragging.current = false;
      setAnchor(null);
      setHover(null);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("pointerup", onUp);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("pointerup", onUp);
    };
  }, [open]);

  const previewRange = useMemo(() => {
    if (!anchor || !hover || anchor === hover) return new Set<string>();
    return new Set(datesBetween(anchor, hover).filter((day) => day >= today));
  }, [anchor, hover, today]);

  function commit(days: string[], mode: "toggle" | "add") {
    const map = new Map(value.map((day) => [day.date, day] as const));
    if (mode === "toggle") {
      const day = days[0]!;
      if (map.has(day)) map.delete(day);
      else map.set(day, { date: day });
    } else {
      const allSelected = days.every((day) => map.has(day));
      for (const day of days) {
        if (allSelected) map.delete(day);
        else if (!map.has(day)) map.set(day, { date: day });
      }
    }
    const next = [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
    onChange(next.slice(0, MAX_DAYS));
  }

  const firstWeekday = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const cells: Array<string | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => iso(view.year, view.month, index + 1)),
  ];

  const shiftMonth = (delta: number) => {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const sorted = value;

  return (
    <div className="datepicker" ref={wrapRef}>
      <button
        type="button"
        className="datepicker-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        {sorted.length === 0
          ? "Choose your dates"
          : sorted.map((day) => formatDay(day.date)).join("  ·  ")}
      </button>

      {open && (
        <div className="calendar" role="dialog" aria-label="Choose wedding dates">
          <div className="calendar-head">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              &#8249;
            </button>
            <span>
              {MONTHS[view.month]} {view.year}
            </span>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">
              &#8250;
            </button>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((letter, index) => (
              <span key={index}>{letter}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {cells.map((day, index) => {
              if (!day) return <span key={`empty-${index}`} className="calendar-empty" />;
              const past = day < today;
              const isSelected = selected.has(day);
              const inPreview = previewRange.has(day);
              const classes = ["calendar-day"];
              if (isSelected) classes.push("calendar-day-on");
              if (inPreview && !isSelected) classes.push("calendar-day-range");
              if (day === today) classes.push("calendar-day-today");
              return (
                <button
                  type="button"
                  key={day}
                  className={classes.join(" ")}
                  disabled={past}
                  aria-pressed={isSelected}
                  onPointerDown={() => {
                    if (past) return;
                    dragging.current = true;
                    setAnchor(day);
                    setHover(day);
                  }}
                  onPointerEnter={() => {
                    if (dragging.current && !past) setHover(day);
                  }}
                  onPointerUp={(event) => {
                    if (past) return;
                    const start = anchor;
                    dragging.current = false;
                    setAnchor(null);
                    setHover(null);
                    if (event.shiftKey && sorted.length > 0) {
                      commit(datesBetween(sorted[sorted.length - 1]!.date, day).filter((d) => d >= today), "add");
                      return;
                    }
                    if (start && start !== day) {
                      commit(datesBetween(start, day).filter((d) => d >= today), "add");
                    } else {
                      commit([day], "toggle");
                    }
                  }}
                >
                  {Number(day.slice(8))}
                </button>
              );
            })}
          </div>

          <p className="calendar-hint">
            Tap a day to add or remove it. Drag across days, or shift-tap, to pick a range.
          </p>
        </div>
      )}

      {sorted.length > 0 && (
        <>
          <div className="date-chips">
            {sorted.map((day) => (
              <span className="date-chip" key={day.date}>
                <strong>{formatDay(day.date)}</strong>
                <input
                  value={day.event ?? ""}
                  placeholder="Event"
                  aria-label={`Event name for ${formatDay(day.date)}`}
                  onChange={(event) =>
                    onChange(
                      value.map((item) =>
                        item.date === day.date ? { ...item, event: event.target.value } : item,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  aria-label={`Remove ${formatDay(day.date)}`}
                  onClick={() => onChange(value.filter((item) => item.date !== day.date))}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
          <p className="date-count">
            {sorted.length} {sorted.length === 1 ? "day" : "days"} selected
          </p>
        </>
      )}
    </div>
  );
}
