/**
 * Seeds a full, demo-able Miami. Deterministic: the RNG is seeded, so re-running
 * produces the same world and screenshots stay stable.
 *
 *   npm run seed
 */
import { PrismaClient, type SkillLevel } from "../src/generated/prisma";
import { SPORTS, CREWS, PLACES, PEOPLE } from "./seed-data";
import { SESSIONS } from "./seed-sessions";

const db = new PrismaClient();

// --- deterministic RNG ------------------------------------------------------
function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260827);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// --- dates, pinned to America/New_York --------------------------------------
const TZ = "America/New_York";

/** Milliseconds this zone is behind UTC at the given instant. */
function zoneOffsetMs(at: Date): number {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  })
    .formatToParts(at)
    .reduce<Record<string, string>>((acc, part) => {
      if (part.type !== "literal") acc[part.type] = part.value;
      return acc;
    }, {});
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return at.getTime() - asUTC;
}

/** Build a UTC Date for a wall-clock time in Miami. */
function miamiDate(y: number, m: number, d: number, h: number, min: number): Date {
  const guess = Date.UTC(y, m - 1, d, h, min);
  return new Date(guess + zoneOffsetMs(new Date(guess)));
}

const today = (() => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date())
    .split("-");
  return { y: +p[0], m: +p[1], d: +p[2] };
})();

/** Days offset from today, at a Miami wall-clock time. */
function at(dayOffset: number, hour: number, minute: number): Date {
  const base = Date.UTC(today.y, today.m - 1, today.d) + dayOffset * 86_400_000;
  const u = new Date(base);
  return miamiDate(u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate(), hour, minute);
}

// --- skill distribution -----------------------------------------------------
const LEVELS: SkillLevel[] = ["CURIOUS", "BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];
/** Bell curve, not a room full of experts. */
const LEVEL_WEIGHTS = [0.08, 0.2, 0.4, 0.24, 0.08];

function rollLevel(primary = false): SkillLevel {
  const r = rand();
  let acc = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    acc += LEVEL_WEIGHTS[i];
    if (r <= acc) {
      // Your main sport tends to be your best one, but only sometimes — a hard
      // +1 on every primary crew turns the whole city into experts.
      const bump = primary && rand() < 0.45 ? 1 : 0;
      return LEVELS[Math.min(LEVELS.length - 1, i + bump)];
    }
  }
  return "INTERMEDIATE";
}
const rank = (l: SkillLevel) => LEVELS.indexOf(l);

const CERTS: Record<string, string[]> = {
  scuba: ["PADI Open Water", "PADI Advanced Open Water", "PADI Rescue Diver", "SSI Nitrox", "PADI Divemaster, Nitrox", "NAUI Advanced, Deep"],
  freediving: ["PADI Freediver", "AIDA 2", "AIDA 3", "Molchanovs Wave 1", "Molchanovs Wave 2", "SSI Level 2"],
  spearfishing: ["FL saltwater licence", "FL saltwater licence, lobster stamp", "Freediver cert + FL licence"],
  sailing: ["US Sailing Basic Keelboat", "ASA 101", "ASA 103/104", "US Sailing Instructor"],
  climbing: ["Top rope belay", "Lead certified", "Lead + AMGA SPI"],
  kitesurfing: ["IKO Level 3", "IKO Level 2", "Self-taught, 8 years"],
  snow: ["AIARE 1", "AIARE 1 + companion rescue", ""],
  surfing: [""],
  mtb: [""],
  trail: [""],
};

async function main() {
  console.log("Clearing…");
  await db.vouch.deleteMany();
  await db.rSVP.deleteMany();
  await db.session.deleteMany();
  await db.membership.deleteMany();
  await db.crew.deleteMany();
  await db.sport.deleteMany();
  await db.user.deleteMany();

  // --- sports ---------------------------------------------------------------
  const sports = new Map<string, { id: string; slug: string }>();
  for (const s of SPORTS) {
    const row = await db.sport.create({ data: { slug: s.slug, name: s.name, icon: s.icon, category: s.category } });
    sports.set(s.slug, row);
  }
  console.log(`${sports.size} sports`);

  // --- crews ----------------------------------------------------------------
  const crews = new Map<string, { id: string; sportSlug: string }>();
  for (const c of CREWS) {
    const sport = sports.get(c.sport)!;
    const row = await db.crew.create({
      data: { slug: c.slug, sportId: sport.id, metro: c.metro, name: c.name, description: c.description },
    });
    crews.set(c.slug, { id: row.id, sportSlug: c.sport });
  }
  console.log(`${crews.size} crews`);

  // --- users ----------------------------------------------------------------
  const users = [];
  for (const p of PEOPLE) {
    const handle = p.name.toLowerCase().replace(/[^a-z]+/g, ".");
    const row = await db.user.create({
      data: {
        email: `${handle}@example.com`,
        name: p.name,
        // Dicebear renders from the seed string, so avatars are stable and need
        // no asset pipeline. The <Avatar> component falls back to initials.
        avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(p.name)}&backgroundColor=12161C`,
        bio: p.bio,
        homeMetro: "Miami",
        phoneVerified: p.phone,
        idVerified: p.id,
      },
    });
    users.push(row);
  }
  console.log(`${users.length} users`);

  // --- memberships ----------------------------------------------------------
  // Everyone gets 2-4 crews. Cross-sport identity is the differentiator, so the
  // overlap has to be real, not incidental.
  const crewSlugs = CREWS.map((c) => c.slug);
  const membersByCrew = new Map<string, string[]>(crewSlugs.map((s) => [s, []]));

  for (const user of users) {
    const n = 3 + Math.floor(rand() * 3); // 3, 4 or 5
    const chosen = shuffle(crewSlugs).slice(0, n);
    for (let i = 0; i < chosen.length; i++) {
      const slug = chosen[i];
      const crew = crews.get(slug)!;
      // First pick is their main sport, so skew it up a notch.
      const level = rollLevel(i === 0);
      const certPool = CERTS[crew.sportSlug] ?? [""];
      const cert = rank(level) >= 2 ? pick(certPool) : certPool[0] ?? "";
      await db.membership.create({
        data: {
          userId: user.id,
          crewId: crew.id,
          skillLevel: level,
          certifications: cert,
          yearsExperience: Math.max(0, rank(level) * 2 + Math.floor(rand() * 5) - 1),
        },
      });
      membersByCrew.get(slug)!.push(user.id);
    }
  }

  // Nobody wants to land on an empty crew page — top the thin ones up.
  for (const slug of crewSlugs) {
    const have = membersByCrew.get(slug)!;
    const crew = crews.get(slug)!;
    const pool = shuffle(users.map((u) => u.id)).filter((id) => !have.includes(id));
    while (have.length < 12 && pool.length) {
      const id = pool.pop()!;
      const level = rollLevel();
      await db.membership.create({
        data: {
          userId: id,
          crewId: crew.id,
          skillLevel: level,
          certifications: rank(level) >= 2 ? pick(CERTS[crew.sportSlug] ?? [""]) : "",
          yearsExperience: Math.max(0, rank(level) * 2 + Math.floor(rand() * 4)),
        },
      });
      have.push(id);
    }
    await db.crew.update({ where: { id: crew.id }, data: { memberCount: have.length } });
  }
  // A crew that hosts an ADVANCED-only boat day needs enough ADVANCED members to
  // actually fill it. Rather than hand-assigning every skill level, roll the bell
  // curve first and then promote the strongest members of any crew that came up
  // short for its own sessions. Keeps the distribution honest and the demo full.
  for (const slug of crewSlugs) {
    const crew = crews.get(slug)!;
    const specs = SESSIONS.filter((sp) => sp.crew === slug);
    if (!specs.length) continue;

    // Walk floors high -> low. Someone who clears ADVANCED also clears BEGINNER,
    // so each floor's requirement is at least the one above it.
    let carried = 0;
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      const floor = LEVELS[i];
      const demand = specs
        .filter((sp) => sp.minSkillLevel === floor)
        .map((sp) => Math.min(sp.going, sp.capacity) + (sp.waitlist ?? 0) + 1);
      const required = Math.max(carried, ...(demand.length ? demand : [0]));
      carried = required;
      if (required === 0) continue;

      const members = await db.membership.findMany({ where: { crewId: crew.id } });
      const clearing = members.filter((m) => rank(m.skillLevel) >= i);
      const short = required - clearing.length;
      if (short <= 0) continue;

      // Promote the closest ones, not random ones.
      const candidates = members
        .filter((m) => rank(m.skillLevel) < i)
        .sort((a, b) => rank(b.skillLevel) - rank(a.skillLevel))
        .slice(0, short);
      for (const m of candidates) {
        await db.membership.update({
          where: { id: m.id },
          data: {
            skillLevel: floor,
            certifications: m.certifications || (i >= 2 ? pick(CERTS[crew.sportSlug] ?? [""]) : ""),
            yearsExperience: Math.max(m.yearsExperience, i * 2),
          },
        });
      }
    }
  }

  const membershipCount = await db.membership.count();
  console.log(`${membershipCount} memberships`);

  // --- sessions + RSVPs -----------------------------------------------------
  const now = Date.now();
  const pastSessionIds: string[] = [];

  for (const spec of SESSIONS) {
    const crew = crews.get(spec.crew)!;
    const place = PLACES[spec.place];
    const startsAt = at(spec.day, spec.hour, spec.minute);
    const isPast = startsAt.getTime() < now;

    // Members of this crew who clear the skill floor, most experienced first so
    // the host is a plausible organiser rather than whoever sorted first.
    const eligible = await db.membership.findMany({
      where: { crewId: crew.id },
      include: { user: true },
    });
    const clearing = eligible.filter((m) => rank(m.skillLevel) >= rank(spec.minSkillLevel));
    const hostPool = clearing.length
      ? clearing.filter((m) => rank(m.skillLevel) >= Math.max(2, rank(spec.minSkillLevel)))
      : eligible;
    const host = (hostPool.length ? pick(hostPool) : pick(eligible))!;

    const session = await db.session.create({
      data: {
        crewId: crew.id,
        hostId: host.userId,
        title: spec.title,
        description: spec.description,
        startsAt,
        durationMins: spec.durationMins,
        meetingPointName: place.name,
        meetingPointNotes: place.notes,
        lat: place.lat,
        lng: place.lng,
        capacity: spec.capacity,
        minSkillLevel: spec.minSkillLevel,
        costCents: spec.costCents,
        costNotes: spec.costNotes ?? "",
        gearRequired: spec.gearRequired ?? "",
        status: isPast ? "completed" : "open",
        isTrip: spec.isTrip ?? false,
        tripEndsAt: spec.endDay != null ? at(spec.endDay, 18, 0) : null,
      },
    });
    if (isPast) pastSessionIds.push(session.id);

    // Attendees: crew members who clear the floor, host excluded (they're in by
    // definition and get their own row first).
    const attendeePool = shuffle(clearing.filter((m) => m.userId !== host.userId));
    const goingTarget = Math.min(spec.going, spec.capacity);

    await db.rSVP.create({
      data: {
        sessionId: session.id,
        userId: host.userId,
        status: "going",
        checkedIn: isPast,
        createdAt: new Date(startsAt.getTime() - 12 * 86_400_000),
      },
    });

    let seat = 1;
    let cursor = 0;
    const stamp = (i: number) => new Date(startsAt.getTime() - (11 - Math.min(10, i)) * 86_400_000 - i * 3_600_000);

    while (seat < goingTarget && cursor < attendeePool.length) {
      const m = attendeePool[cursor++];
      await db.rSVP.create({
        data: {
          sessionId: session.id,
          userId: m.userId,
          status: "going",
          // A couple of no-shows on past sessions keeps check-in honest.
          checkedIn: isPast ? rand() > 0.12 : false,
          createdAt: stamp(seat),
        },
      });
      seat++;
    }

    // Overflow lands on the waitlist in arrival order.
    let wl = 0;
    while (wl < (spec.waitlist ?? 0) && cursor < attendeePool.length) {
      const m = attendeePool[cursor++];
      await db.rSVP.create({
        data: { sessionId: session.id, userId: m.userId, status: "waitlist", createdAt: stamp(seat + wl) },
      });
      wl++;
    }

    const going = await db.rSVP.count({ where: { sessionId: session.id, status: "going" } });
    if (!isPast && going >= spec.capacity) {
      await db.session.update({ where: { id: session.id }, data: { status: "full" } });
    }
  }
  console.log(`${await db.session.count()} sessions (${pastSessionIds.length} in the past)`);
  console.log(`${await db.rSVP.count()} RSVPs`);

  // --- vouches --------------------------------------------------------------
  // Only between people who were both checked in to the same past session —
  // the same rule the server action enforces. Deliberately partial, so the
  // dashboard's "vouch for someone you went with" prompt has work left to do.
  let vouchCount = 0;
  for (const sessionId of pastSessionIds) {
    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: { crew: true, rsvps: { where: { checkedIn: true }, include: { user: true } } },
    });
    if (!session) continue;
    const attended = session.rsvps.map((r) => r.userId);
    const notes = [
      "Rock solid buddy. Checked my gauge before I did.",
      "Calm in current, good communication the whole dive.",
      "Turned up early, helped everyone rig, no ego.",
      "Knows the site cold and shares beta instead of hoarding it.",
      "Held the line for a slower rider without making it weird.",
      "Would go anywhere with them.",
    ];
    for (const from of attended) {
      for (const to of shuffle(attended.filter((a) => a !== from)).slice(0, 2)) {
        if (rand() > 0.55) continue;
        try {
          await db.vouch.create({
            data: { fromUserId: from, toUserId: to, sportId: (await db.crew.findUnique({ where: { id: session.crewId } }))!.sportId, note: pick(notes) },
          });
          vouchCount++;
        } catch {
          // unique(from,to,sport) — already vouched, fine.
        }
      }
    }
  }
  console.log(`${vouchCount} vouches`);
  console.log("\nSeeded.");
  console.log("Sign in as any seeded user. The fullest demo account is");
  console.log("  anouk.visser@example.com  — hosting, going, waitlisted, and has a past session to vouch on.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
