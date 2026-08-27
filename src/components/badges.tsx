import { SKILL_LABEL } from "@/lib/skill";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import type { SkillLevel } from "@/generated/prisma";

/** The skill floor, stated plainly. Never a coloured "level 4 of 5" bar. */
export function SkillBadge({
  level,
  floor = false,
  tone = "dark",
}: {
  level: SkillLevel;
  /** Renders as "X and up", which is what a session's minimum actually means. */
  floor?: boolean;
  tone?: "dark" | "light";
}) {
  return (
    <span
      className="label inline-flex items-center gap-1 rounded-chip px-1.5 py-1"
      style={{
        background: tone === "dark" ? "var(--color-ink-raise)" : "rgba(18,22,28,0.08)",
        color: tone === "dark" ? "rgba(232,234,230,0.78)" : "rgba(18,22,28,0.72)",
        boxShadow: tone === "dark" ? "inset 0 0 0 1px var(--color-ink-line)" : "inset 0 0 0 1px rgba(18,22,28,0.14)",
      }}
    >
      {SKILL_LABEL[level]}
      {floor ? " +" : ""}
    </span>
  );
}

/** The sport's canopy colour, carrying the sport's name. Taxonomy, not garnish. */
export function SportTag({
  name,
  icon,
  category,
  solid = false,
}: {
  name: string;
  icon?: string;
  category: string;
  solid?: boolean;
}) {
  const hex = categoryHex(category);
  return (
    <span
      className="label inline-flex items-center gap-1.5 rounded-chip px-2 py-1"
      style={
        solid
          ? { background: hex, color: categoryTextOn(category) }
          : { color: hex, boxShadow: `inset 0 0 0 1px ${hex}66` }
      }
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      {name}
    </span>
  );
}

export function TripBadge({ days }: { days: number }) {
  return (
    <span className="label inline-flex items-center gap-1 rounded-chip bg-ink px-2 py-1 text-paper">
      Trip · <span className="num">{days}</span> days
    </span>
  );
}

export function VerifiedBadge({ kind }: { kind: "phone" | "id" }) {
  return (
    <span
      className="label inline-flex items-center gap-1 rounded-chip px-1.5 py-1"
      style={{ color: "var(--color-water)", boxShadow: "inset 0 0 0 1px rgba(0,165,196,0.4)" }}
      title={kind === "phone" ? "Phone number verified" : "Government ID verified"}
    >
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="M2.5 6.2 4.8 8.5 9.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {kind === "phone" ? "Phone" : "ID"}
    </span>
  );
}

/** Spots-left counter. Goes magenta when it's nearly gone — the one place in the
 *  feed where colour means urgency rather than category. */
export function SpotsLeft({ left, capacity }: { left: number; capacity: number }) {
  const tight = left <= 2;
  return (
    <span className="text-right leading-none">
      <span
        className="num block text-[22px] font-semibold tracking-tight"
        style={{ color: left === 0 ? "rgba(232,234,230,0.4)" : tight ? "var(--color-air)" : "var(--color-paper)" }}
      >
        {left === 0 ? "Full" : left}
      </span>
      <span className="label mt-1 block text-paper/45">
        {left === 0 ? `of ${capacity}` : left === 1 ? "spot left" : "spots left"}
      </span>
    </span>
  );
}
