"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SessionCard } from "@/components/session-card";
import { EmptyState, ButtonLink } from "@/components/ui";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import { SKILL_LABEL, SKILL_ORDER, skillRank } from "@/lib/skill";
import type { SessionCardData } from "@/server/queries";
import type { SkillLevel } from "@/generated/prisma";

type Range = "all" | "week" | "fortnight" | "month";

const RANGES: { key: Range; label: string; days: number | null }[] = [
  { key: "all", label: "Any time", days: null },
  { key: "week", label: "7 days", days: 7 },
  { key: "fortnight", label: "2 weeks", days: 14 },
  { key: "month", label: "30 days", days: 30 },
];

/**
 * The home screen for members. Chronological, never algorithmic — the ordering
 * is "what happens next", which is the only ordering that serves the job.
 *
 * Filtering is client-side over a payload the server already sent. There are
 * tens of sessions, not thousands, and a filter that round-trips feels broken on
 * a phone.
 */
export function SessionFeed({
  mine,
  adjacent,
  yourRsvps,
  sports,
  hasCrews,
  now,
}: {
  mine: SessionCardData[];
  /** Sessions from crews the user is *not* in — so an empty feed is never a dead end. */
  adjacent: SessionCardData[];
  yourRsvps: Record<string, "going" | "waitlist">;
  sports: { slug: string; name: string; icon: string; category: string }[];
  hasCrews: boolean;
  /** Page-load time, passed down from the server so filtering stays pure. */
  now: number;
}) {
  const [tab, setTab] = useState<"sessions" | "trips">("sessions");
  const [sportSlugs, setSportSlugs] = useState<string[]>([]);
  const [range, setRange] = useState<Range>("all");
  const [minSkill, setMinSkill] = useState<SkillLevel | "any">("any");
  const [openOnly, setOpenOnly] = useState(false);

  const filter = useMemo(() => {
    const rangeDays = RANGES.find((r) => r.key === range)?.days ?? null;
    const cutoff = rangeDays ? now + rangeDays * 86_400_000 : null;

    return (list: SessionCardData[]) =>
      list.filter((s) => {
        if (tab === "trips" ? !s.isTrip : s.isTrip) return false;
        if (sportSlugs.length && !sportSlugs.includes(s.crew.sport.slug)) return false;
        if (cutoff && s.startsAt.getTime() > cutoff) return false;
        if (minSkill !== "any" && skillRank(s.minSkillLevel) > skillRank(minSkill)) return false;
        if (openOnly) {
          const going = s.rsvps.filter((r) => r.status === "going").length;
          if (going >= s.capacity) return false;
        }
        return true;
      });
  }, [tab, sportSlugs, range, minSkill, openOnly, now]);

  const shown = filter(mine);
  const shownAdjacent = filter(adjacent);
  const tripCount = mine.filter((s) => s.isTrip).length;

  const toggleSport = (slug: string) =>
    setSportSlugs((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const anyFilter = sportSlugs.length > 0 || range !== "all" || minSkill !== "any" || openOnly;

  return (
    <>
      {/* tabs */}
      <div className="mb-4 flex items-center gap-1 border-b border-ink-line">
        {(["sessions", "trips"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="label relative px-3 py-3 transition-colors duration-150"
            style={{ color: tab === t ? "var(--color-paper)" : "rgba(232,234,230,0.45)" }}
          >
            {t === "sessions" ? "Sessions" : "Trips"}
            {t === "trips" && tripCount > 0 ? <span className="num ml-1.5 opacity-60">{tripCount}</span> : null}
            <span
              className="absolute inset-x-0 -bottom-px h-[2px]"
              style={{ background: tab === t ? "var(--color-air)" : "transparent" }}
            />
          </button>
        ))}
      </div>

      {/* filter rail — scrolls horizontally on a phone rather than wrapping into
          a wall of chips above the content */}
      <div className="rail -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {sports.map((sport) => {
          const on = sportSlugs.includes(sport.slug);
          const hex = categoryHex(sport.category);
          return (
            <button
              key={sport.slug}
              type="button"
              aria-pressed={on}
              onClick={() => toggleSport(sport.slug)}
              className="label inline-flex shrink-0 items-center gap-1.5 rounded-chip px-2.5 py-2 transition-[background-color,color,box-shadow] duration-150"
              style={
                on
                  ? { background: hex, color: categoryTextOn(sport.category) }
                  : { color: "rgba(232,234,230,0.7)", boxShadow: `inset 0 0 0 1px ${hex}45` }
              }
            >
              <span aria-hidden="true">{sport.icon}</span>
              {sport.name}
            </button>
          );
        })}
      </div>

      <div className="rail -mx-4 mb-6 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {RANGES.map((r) => (
          <button
            key={r.key}
            type="button"
            aria-pressed={range === r.key}
            onClick={() => setRange(r.key)}
            className="label shrink-0 rounded-chip px-2.5 py-2 transition-colors duration-150"
            style={{
              color: range === r.key ? "var(--color-ink)" : "rgba(232,234,230,0.6)",
              background: range === r.key ? "var(--color-paper)" : "transparent",
              boxShadow: range === r.key ? "none" : "inset 0 0 0 1px var(--color-ink-line)",
            }}
          >
            {r.label}
          </button>
        ))}

        <span className="mx-1 h-5 w-px shrink-0 bg-ink-line" aria-hidden="true" />

        <select
          value={minSkill}
          onChange={(e) => setMinSkill(e.target.value as SkillLevel | "any")}
          aria-label="Highest skill floor to show"
          className="label shrink-0 rounded-chip bg-transparent px-2.5 py-2 text-paper/70 ring-1 ring-inset ring-ink-line focus:outline-none"
        >
          <option value="any">Any skill floor</option>
          {SKILL_ORDER.map((l) => (
            <option key={l} value={l}>
              Up to {SKILL_LABEL[l].toLowerCase()}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-pressed={openOnly}
          onClick={() => setOpenOnly((v) => !v)}
          className="label shrink-0 rounded-chip px-2.5 py-2 transition-colors duration-150"
          style={{
            color: openOnly ? "var(--color-ink)" : "rgba(232,234,230,0.6)",
            background: openOnly ? "var(--color-paper)" : "transparent",
            boxShadow: openOnly ? "none" : "inset 0 0 0 1px var(--color-ink-line)",
          }}
        >
          Spots left only
        </button>

        {anyFilter ? (
          <button
            type="button"
            onClick={() => {
              setSportSlugs([]);
              setRange("all");
              setMinSkill("any");
              setOpenOnly(false);
            }}
            className="label shrink-0 px-2 py-2 text-paper/45 underline underline-offset-4 hover:text-paper"
          >
            Clear
          </button>
        ) : null}
      </div>

      {/* results */}
      {shown.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((s) => (
            <SessionCard key={s.id} session={s} yourStatus={yourRsvps[s.id] ?? null} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            !hasCrews
              ? "You are not in any crews yet"
              : anyFilter
                ? "Nothing matches that"
                : tab === "trips"
                  ? "No trips on the calendar in your crews"
                  : "Your crews have nothing scheduled"
          }
          body={
            !hasCrews
              ? "Join a couple of crews and this becomes the only screen you need."
              : anyFilter
                ? "Loosen a filter, or look at what the neighbouring crews have on below."
                : "This is the moment to post one. A session with your name on it is how the next six weeks fill up — and the crews below have things running in the meantime."
          }
          action={
            <>
              <ButtonLink href="/sessions/new">Post a session</ButtonLink>
              <ButtonLink href="/crews" tone="ghost">
                Browse crews
              </ButtonLink>
            </>
          }
        />
      )}

      {/* Adjacent crews. An empty feed must never be a dead end, and this is also
          where cross-sport discovery actually happens. */}
      {shownAdjacent.length > 0 && shown.length < 6 ? (
        <section className="mt-12">
          <div className="mb-4 flex items-end justify-between gap-4 border-b border-ink-line pb-3">
            <div>
              <h2 className="display text-[22px]">Next door</h2>
              <p className="mt-1.5 text-[13.5px] text-paper/50">
                Crews you are not in yet, running things you can reach. Joining is one tap on the session.
              </p>
            </div>
            <Link href="/crews" className="label shrink-0 text-paper/50 underline underline-offset-4 hover:text-paper">
              All crews
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shownAdjacent.slice(0, 6).map((s) => (
              <SessionCard key={s.id} session={s} yourStatus={yourRsvps[s.id] ?? null} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
