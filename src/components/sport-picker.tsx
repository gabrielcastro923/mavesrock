"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import { formatMonthDay, formatTime } from "@/lib/format";

export type PickerSport = { slug: string; name: string; icon: string; category: string };
export type PickerSession = {
  id: string;
  title: string;
  startsAt: string;
  sportSlug: string;
  sportIcon: string;
  category: string;
  meetingPointName: string;
  spotsLeft: number;
  hostName: string;
};

/**
 * The interactive proof. This is onboarding step 1, rendered on the landing page
 * and running against the seeded database — tapping a sport changes a real count
 * of real upcoming sessions, with real dates and hosts, before the visitor has
 * an account. Whatever they pick rides through to /join, so nothing is retyped.
 *
 * The filtering is client-side over a payload the server already sent: this has
 * to feel instant on a phone, and there are only thirty sessions.
 */
export function SportPicker({
  sports,
  sessions,
  counts,
}: {
  sports: PickerSport[];
  sessions: PickerSession[];
  counts: Record<string, number>;
}) {
  const [picked, setPicked] = useState<string[]>([]);

  const toggle = (slug: string) =>
    setPicked((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const matching = useMemo(
    () => (picked.length === 0 ? sessions : sessions.filter((s) => picked.includes(s.sportSlug))),
    [picked, sessions],
  );

  const total = picked.length === 0
    ? Object.values(counts).reduce((a, b) => a + b, 0)
    : picked.reduce((sum, slug) => sum + (counts[slug] ?? 0), 0);

  const joinHref = picked.length ? `/join?sports=${encodeURIComponent(picked.join(","))}` : "/join";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
      <div>
        <p className="label text-paper/45">Step one, and you can do it right here</p>
        <h2 className="display mt-3 text-[34px] sm:text-[46px]">What do you actually do?</h2>
        <p className="mt-3 max-w-[52ch] text-[15px] text-paper/60">
          Pick everything. Most people here do three or four of these, which is the
          entire point — your kite crew and your freedive crew are full of the same
          faces, and no other app knows that.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {sports.map((sport) => {
            const on = picked.includes(sport.slug);
            const hex = categoryHex(sport.category);
            const count = counts[sport.slug] ?? 0;
            return (
              <button
                key={sport.slug}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(sport.slug)}
                className="inline-flex items-center gap-2 rounded-chip px-3 py-2.5 text-[14px] font-medium transition-[background-color,color,box-shadow] duration-150 ease-out"
                style={
                  on
                    ? { background: hex, color: categoryTextOn(sport.category), boxShadow: "none" }
                    : { background: "transparent", color: "var(--color-paper)", boxShadow: `inset 0 0 0 1px ${hex}59` }
                }
              >
                <span aria-hidden="true">{sport.icon}</span>
                {sport.name}
                <span
                  className="num text-[12px]"
                  style={{ opacity: on ? 0.7 : 0.45 }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-ink-line pt-6">
          <p className="text-[15px]">
            <span className="num text-[30px] font-semibold tracking-tight">{total}</span>
            <span className="ml-2 text-paper/60">
              {total === 1 ? "session" : "sessions"} in the next six weeks
              {picked.length ? ` across ${picked.length} ${picked.length === 1 ? "sport" : "sports"}` : " across all ten"}
            </span>
          </p>
          <Link
            href={joinHref}
            className="ml-auto inline-flex items-center gap-2 rounded-chip bg-air px-5 py-3 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#ff5da6]"
          >
            {picked.length ? `Continue with ${picked.length}` : "Get started"}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2.5 7h9M8 3.5l3.5 3.5L8 10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </div>

      {/* live preview of what they'd actually be joining */}
      <div className="rounded-chip bg-ink-raise p-1.5 ring-1 ring-inset ring-ink-line">
        <p className="label px-3 py-3 text-paper/45">
          {picked.length ? "Next up in your sports" : "Next up in Miami"}
        </p>
        <ul className="space-y-px">
          {matching.slice(0, 6).map((s) => {
            const hex = categoryHex(s.category);
            return (
              <li key={s.id}>
                <Link
                  href={`/sessions/${s.id}`}
                  className="block rounded-chip px-3 py-3 transition-colors duration-150 hover:bg-ink"
                  style={{ borderLeft: `3px solid ${hex}` }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="label text-paper/50">
                      <span aria-hidden="true">{s.sportIcon}</span>{" "}
                      <span className="num">{formatMonthDay(new Date(s.startsAt))}</span>{" "}
                      <span className="num">{formatTime(new Date(s.startsAt))}</span>
                    </span>
                    <span className="label shrink-0" style={{ color: s.spotsLeft <= 2 ? "var(--color-air)" : "rgba(232,234,230,0.45)" }}>
                      {s.spotsLeft === 0 ? "Full" : `${s.spotsLeft} left`}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-snug font-medium">{s.title}</p>
                  <p className="mt-1 truncate text-[12.5px] text-paper/45">
                    {s.meetingPointName} · {s.hostName}
                  </p>
                </Link>
              </li>
            );
          })}
          {matching.length === 0 ? (
            <li className="px-3 py-6 text-[14px] text-paper/50">
              Nothing on the calendar for that combination yet. That is exactly when
              you post one — a session with your name on it is how a crew starts.
            </li>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
