import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { SkillBadge, SpotsLeft } from "@/components/badges";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import { spotsLeft, waitlistCount } from "@/lib/rsvp";
import {
  formatCost,
  formatMonth,
  formatDayNum,
  formatTime,
  formatWeekday,
  relativeDay,
  tripDays,
} from "@/lib/format";
import type { SessionCardData } from "@/server/queries";

/**
 * The session card is a gauge, not a blog post: the same four readings sit in the
 * same four slots on every card, so a stack of them scans like an instrument row.
 * The 3px left edge is the sport's canopy colour — that bar is the taxonomy.
 */
export function SessionCard({
  session,
  yourStatus,
}: {
  session: SessionCardData;
  /** Your own RSVP on this session, when the surface knows it. */
  yourStatus?: "going" | "waitlist" | null;
}) {
  const hex = categoryHex(session.crew.sport.category);
  const left = spotsLeft(session.capacity, session.rsvps);
  const waiting = waitlistCount(session.rsvps);
  const cancelled = session.status === "cancelled";

  // Trips invert: the canopy colour becomes the ground. A trip is unmistakable in
  // a chronological list without needing a badge to explain itself.
  const trip = session.isTrip;
  const days = trip ? tripDays(session.startsAt, session.tripEndsAt) : 1;

  return (
    <Link
      href={`/sessions/${session.id}`}
      className="group relative block overflow-hidden rounded-chip transition-[box-shadow,transform] duration-150 ease-out focus-visible:outline-none"
      style={{
        background: trip ? hex : "var(--color-ink-raise)",
        color: trip ? categoryTextOn(session.crew.sport.category) : undefined,
        borderLeft: trip ? undefined : `3px solid ${hex}`,
        boxShadow: trip ? "none" : "inset 0 0 0 1px var(--color-ink-line)",
        opacity: cancelled ? 0.55 : 1,
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        style={{ boxShadow: trip ? "inset 0 0 0 2px rgba(18,22,28,0.35)" : `inset 0 0 0 1px ${hex}80` }}
      />

      <div className="flex items-start gap-3 p-4">
        {/* slot 1 — when */}
        <div className="shrink-0 text-center leading-none" style={{ minWidth: 44 }}>
          <span className="label block opacity-55">{formatMonth(session.startsAt)}</span>
          <span className="num mt-1.5 block text-[26px] font-semibold tracking-tight">
            {formatDayNum(session.startsAt)}
          </span>
          <span className="label mt-1.5 block opacity-55">{formatWeekday(session.startsAt)}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="label mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 opacity-70">
                <span aria-hidden="true">{session.crew.sport.icon}</span>
                <span>{session.crew.sport.name}</span>
                <span aria-hidden="true">·</span>
                <span className="num">{formatTime(session.startsAt)}</span>
                {trip ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      <span className="num">{days}</span> days
                    </span>
                  </>
                ) : null}
              </div>
              <h3 className="text-[16px] leading-snug font-semibold text-balance">{session.title}</h3>
            </div>

            {/* slot 2 — how many seats */}
            {trip ? (
              <span className="shrink-0 text-right leading-none">
                <span className="num block text-[22px] font-semibold tracking-tight">
                  {left === 0 ? "Full" : left}
                </span>
                <span className="label mt-1 block opacity-60">{left === 0 ? `of ${session.capacity}` : "spots"}</span>
              </span>
            ) : (
              <SpotsLeft left={left} capacity={session.capacity} />
            )}
          </div>

          {/* slot 3 — meta rail: where / floor / cost, always in this order */}
          <div
            className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px]"
            style={{ color: trip ? "rgba(18,22,28,0.72)" : "rgba(232,234,230,0.55)" }}
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <PinGlyph />
              <span className="truncate">{session.meetingPointName}</span>
            </span>
            <SkillBadge level={session.minSkillLevel} floor tone={trip ? "light" : "dark"} />
            <span className="num">{formatCost(session.costCents)}</span>
          </div>

          {/* slot 4 — who's running it, and your standing */}
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <Avatar name={session.host.name} src={session.host.avatarUrl} size={22} />
              <span
                className="truncate text-[12.5px]"
                style={{ color: trip ? "rgba(18,22,28,0.75)" : "rgba(232,234,230,0.6)" }}
              >
                {session.host.name}
              </span>
            </span>

            <span className="flex shrink-0 items-center gap-2">
              {cancelled ? (
                <span className="label" style={{ color: trip ? "rgba(18,22,28,0.6)" : "rgba(232,234,230,0.5)" }}>
                  Cancelled
                </span>
              ) : yourStatus === "going" ? (
                <span className="label" style={{ color: trip ? "rgba(18,22,28,0.85)" : "var(--color-water)" }}>
                  You&apos;re in
                </span>
              ) : yourStatus === "waitlist" ? (
                <span className="label" style={{ color: trip ? "rgba(18,22,28,0.7)" : "var(--color-land)" }}>
                  Waitlist
                </span>
              ) : waiting > 0 ? (
                <span className="label" style={{ color: trip ? "rgba(18,22,28,0.6)" : "rgba(232,234,230,0.45)" }}>
                  <span className="num">{waiting}</span> waiting
                </span>
              ) : (
                <span className="label" style={{ color: trip ? "rgba(18,22,28,0.6)" : "rgba(232,234,230,0.45)" }}>
                  {relativeDay(session.startsAt)}
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function PinGlyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M6 11S1.8 7.6 1.8 4.9A4.2 4.2 0 0 1 10.2 4.9C10.2 7.6 6 11 6 11Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="4.8" r="1.35" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
