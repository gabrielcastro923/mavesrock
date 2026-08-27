/**
 * All formatting is pinned to America/New_York. Every session in the seed is in
 * South Florida, and a session time that shifts with the viewer's machine clock
 * is worse than useless when the whole point is "be at the ramp at 6:40."
 */
const TZ = "America/New_York";

const dayFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  weekday: "short",
  month: "short",
  day: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  hour: "numeric",
  minute: "2-digit",
});

const monthDayFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  month: "short",
  day: "numeric",
});

const weekdayFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" });
const dayNumFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, day: "numeric" });
const monthFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short" });

export const formatDay = (d: Date) => dayFmt.format(d);
export const formatTime = (d: Date) => timeFmt.format(d).replace(" ", "").toLowerCase();
export const formatMonthDay = (d: Date) => monthDayFmt.format(d);
export const formatWeekday = (d: Date) => weekdayFmt.format(d).toUpperCase();
export const formatDayNum = (d: Date) => dayNumFmt.format(d);
export const formatMonth = (d: Date) => monthFmt.format(d).toUpperCase();

export const formatDayTime = (d: Date) => `${formatDay(d)} · ${formatTime(d)}`;

/** "Free" reads better than "$0" on a card full of prices. */
export function formatCost(cents: number, notes?: string): string {
  if (cents <= 0) return notes?.trim() ? "Free" : "Free";
  const dollars = cents / 100;
  const s = dollars % 1 === 0 ? `$${dollars.toFixed(0)}` : `$${dollars.toFixed(2)}`;
  return s;
}

/** Inclusive day count for trips: departing Fri, back Sun = 3 days. */
export function tripDays(startsAt: Date, endsAt: Date | null): number {
  if (!endsAt) return 1;
  const ms = endsAt.getTime() - startsAt.getTime();
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

/** "in 3 days" / "tomorrow" / "today" — relative to now, in TZ day boundaries. */
export function relativeDay(d: Date, now: Date = new Date()): string {
  const dayKey = (x: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(x);
  const a = new Date(dayKey(now));
  const b = new Date(dayKey(d));
  const diff = Math.round((b.getTime() - a.getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < 0) return `${Math.abs(diff)} days ago`;
  if (diff < 7) return `In ${diff} days`;
  if (diff < 14) return "Next week";
  return `In ${Math.floor(diff / 7)} weeks`;
}

/**
 * Reading the clock is a side effect. On the server that is exactly right — a
 * render is one request — but it has to be read through a function so the call
 * is not sitting inline in a component body, and so client components can be
 * handed the value rather than reading it themselves mid-render.
 */
export const nowMs = (): number => Date.now();

export const isPast = (d: Date): boolean => d.getTime() < nowMs();
