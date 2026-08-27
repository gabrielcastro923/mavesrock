/**
 * Shared reads. Pages import from here rather than reaching into Prisma directly,
 * so the include-shapes the components expect stay in one place.
 */
import { db } from "@/lib/db";
import type { SkillLevel } from "@/generated/prisma";

export const sessionCardInclude = {
  crew: { include: { sport: true } },
  host: { select: { id: true, name: true, avatarUrl: true } },
  rsvps: { select: { id: true, userId: true, status: true, createdAt: true, checkedIn: true } },
} as const;

export type SessionCardData = Awaited<ReturnType<typeof getUpcomingSessions>>[number];

/** Upcoming, not cancelled, soonest first. */
export async function getUpcomingSessions(opts?: { crewIds?: string[]; take?: number; trips?: boolean }) {
  return db.session.findMany({
    where: {
      startsAt: { gt: new Date() },
      status: { not: "cancelled" },
      ...(opts?.crewIds ? { crewId: { in: opts.crewIds } } : {}),
      ...(opts?.trips === undefined ? {} : { isTrip: opts.trips }),
    },
    include: sessionCardInclude,
    orderBy: { startsAt: "asc" },
    ...(opts?.take ? { take: opts.take } : {}),
  });
}

export async function getSports() {
  return db.sport.findMany({ orderBy: { name: "asc" } });
}

export async function getCrewsWithSport() {
  return db.crew.findMany({
    include: { sport: true },
    orderBy: [{ metro: "asc" }, { name: "asc" }],
  });
}

export async function getMyCrewIds(userId: string): Promise<string[]> {
  const rows = await db.membership.findMany({ where: { userId }, select: { crewId: true } });
  return rows.map((r) => r.crewId);
}

export async function getMyMemberships(userId: string) {
  return db.membership.findMany({
    where: { userId },
    include: { crew: { include: { sport: true } } },
    orderBy: { joinedAt: "asc" },
  });
}

/** Count of upcoming sessions per sport — powers the landing page picker. */
export async function getSessionCountsBySport(): Promise<Record<string, number>> {
  const rows = await db.session.findMany({
    where: { startsAt: { gt: new Date() }, status: { not: "cancelled" } },
    select: { crew: { select: { sport: { select: { slug: true } } } } },
  });
  const counts: Record<string, number> = {};
  for (const r of rows) {
    const slug = r.crew.sport.slug;
    counts[slug] = (counts[slug] ?? 0) + 1;
  }
  return counts;
}

/**
 * "People in your kite crew are also in the freedive crew." Given a crew, the
 * other crews its members belong to, most-shared first. This is the cross-sport
 * differentiator made concrete.
 */
export async function getAdjacentCrews(crewId: string, take = 3) {
  const members = await db.membership.findMany({ where: { crewId }, select: { userId: true } });
  const ids = members.map((m) => m.userId);
  if (!ids.length) return [];

  const others = await db.membership.findMany({
    where: { userId: { in: ids }, crewId: { not: crewId } },
    include: { crew: { include: { sport: true } } },
  });

  const tally = new Map<string, { crew: (typeof others)[number]["crew"]; count: number }>();
  for (const m of others) {
    const entry = tally.get(m.crewId);
    if (entry) entry.count++;
    else tally.set(m.crewId, { crew: m.crew, count: 1 });
  }

  return [...tally.values()].sort((a, b) => b.count - a.count).slice(0, take);
}

/** Vouches received, grouped by sport, for the profile page. */
export async function getVouchesFor(userId: string) {
  return db.vouch.findMany({
    where: { toUserId: userId },
    include: { from: { select: { id: true, name: true, avatarUrl: true } }, sport: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getVouchCounts(userIds: string[]): Promise<Record<string, number>> {
  if (!userIds.length) return {};
  const rows = await db.vouch.groupBy({
    by: ["toUserId"],
    where: { toUserId: { in: userIds } },
    _count: { _all: true },
  });
  return Object.fromEntries(rows.map((r) => [r.toUserId, r._count._all]));
}

/** Skill level per sport for one user — used to badge them across the app. */
export async function getSkillBySport(userId: string): Promise<Record<string, SkillLevel>> {
  const rows = await db.membership.findMany({
    where: { userId },
    include: { crew: { select: { sportId: true } } },
  });
  const out: Record<string, SkillLevel> = {};
  for (const r of rows) out[r.crew.sportId] = r.skillLevel;
  return out;
}

export async function getSessionsAttendedCount(userId: string) {
  return db.rSVP.count({ where: { userId, checkedIn: true } });
}
