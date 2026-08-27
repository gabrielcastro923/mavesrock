import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getVouchCounts } from "@/server/queries";
import { Avatar } from "@/components/avatar";
import { SkillBadge, SportTag, TripBadge } from "@/components/badges";
import { MapPin } from "@/components/map-pin";
import { RsvpButton, type RsvpView } from "@/components/rsvp-button";
import { HostPanel } from "@/components/host-panel";
// No DMs in this MVP by design — the host's email is revealed on request.
import { ContactHost } from "@/components/contact-host";
import { Shell } from "@/components/ui";
import { categoryHex } from "@/lib/sports";
import { effectiveLevel, meetsFloor, SKILL_LABEL } from "@/lib/skill";
import { spotsLeft, waitlistPosition } from "@/lib/rsvp";
import {
  formatCost,
  formatDay,
  formatDuration,
  formatTime,
  isPast,
  relativeDay,
  tripDays,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SessionDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();

  const session = await db.session.findUnique({
    where: { id },
    include: {
      crew: { include: { sport: true } },
      host: true,
      rsvps: { include: { user: true }, orderBy: { createdAt: "asc" } },
    },
  });
  if (!session) notFound();

  const hex = categoryHex(session.crew.sport.category);
  const going = session.rsvps.filter((r) => r.status === "going");
  const waiting = session.rsvps.filter((r) => r.status === "waitlist");
  const left = spotsLeft(session.capacity, session.rsvps);
  const hasStarted = isPast(session.startsAt);
  const isHost = user?.id === session.hostId;

  // Skill level of everyone on the roster, in this crew, for the roster badges.
  const rosterIds = session.rsvps.map((r) => r.userId);
  const [memberships, vouchCounts, myMembership] = await Promise.all([
    db.membership.findMany({ where: { crewId: session.crewId, userId: { in: rosterIds } } }),
    getVouchCounts(rosterIds),
    user
      ? db.membership.findUnique({ where: { userId_crewId: { userId: user.id, crewId: session.crewId } } })
      : Promise.resolve(null),
  ]);
  const levelByUser = Object.fromEntries(memberships.map((m) => [m.userId, m.skillLevel]));

  // --- which RSVP state is this person in? ----------------------------------
  let view: RsvpView;
  const myRsvp = user ? session.rsvps.find((r) => r.userId === user.id) : undefined;

  if (session.status === "cancelled") view = { kind: "cancelled" };
  else if (hasStarted) view = { kind: "past" };
  else if (isHost) view = { kind: "host" };
  else if (myRsvp?.status === "going") view = { kind: "going" };
  else if (myRsvp?.status === "waitlist")
    view = { kind: "waitlist", position: waitlistPosition(session.rsvps, user!.id) ?? 1 };
  else if (user && !meetsFloor(effectiveLevel(myMembership?.skillLevel), session.minSkillLevel)) {
    const alternatives = await db.session.findMany({
      where: {
        crewId: session.crewId,
        status: { in: ["open", "full"] },
        startsAt: { gt: new Date() },
        id: { not: session.id },
      },
      orderBy: { startsAt: "asc" },
      take: 10,
    });
    const reachable = alternatives.find((s) =>
      meetsFloor(effectiveLevel(myMembership?.skillLevel), s.minSkillLevel),
    );
    view = {
      kind: "blocked",
      floorLabel: SKILL_LABEL[session.minSkillLevel],
      yourStanding: myMembership
        ? `you are ${SKILL_LABEL[myMembership.skillLevel].toLowerCase()} in this crew`
        : "you are not in this crew yet",
      alternative: reachable ? { id: reachable.id, title: reachable.title } : null,
    };
  } else if (left === 0) view = { kind: "full" };
  else view = { kind: "open", spotsLeft: left };

  return (
    <Shell className="py-6 sm:py-10">
      <Link
        href="/sessions"
        className="label mb-5 inline-flex items-center gap-1.5 text-paper/45 transition-colors duration-150 hover:text-paper"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M7.5 2.5 4 6l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        All sessions
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        {/* ---- main column ------------------------------------------------- */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <SportTag
              name={session.crew.sport.name}
              icon={session.crew.sport.icon}
              category={session.crew.sport.category}
              solid
            />
            {session.isTrip ? <TripBadge days={tripDays(session.startsAt, session.tripEndsAt)} /> : null}
            {session.status === "cancelled" ? (
              <span className="label rounded-chip px-2 py-1" style={{ color: "var(--color-air)", boxShadow: "inset 0 0 0 1px rgba(240,78,152,0.4)" }}>
                Cancelled
              </span>
            ) : null}
          </div>

          <h1 className="display mt-4 text-[30px] leading-[0.98] text-balance sm:text-[42px]">
            {session.title}
          </h1>

          {/* the instrument row: the four readings that decide whether you go */}
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-chip bg-ink-line sm:grid-cols-4">
            <Reading label="When" value={formatDay(session.startsAt)} sub={`${formatTime(session.startsAt)} · ${relativeDay(session.startsAt)}`} />
            <Reading
              label={session.isTrip ? "Length" : "Duration"}
              value={session.isTrip ? `${tripDays(session.startsAt, session.tripEndsAt)} days` : formatDuration(session.durationMins)}
              sub={session.isTrip && session.tripEndsAt ? `back ${formatDay(session.tripEndsAt)}` : undefined}
            />
            <Reading label="Seats" value={left === 0 ? "Full" : String(left)} sub={`of ${session.capacity}${waiting.length ? ` · ${waiting.length} waiting` : ""}`} accent={left <= 2 && left > 0 ? "var(--color-air)" : undefined} />
            <Reading label="Cost" value={formatCost(session.costCents)} sub={session.costNotes || undefined} />
          </dl>

          {session.description ? (
            <div className="mt-8">
              <h2 className="label mb-3 text-paper/45">The plan</h2>
              <p className="max-w-[68ch] text-[15.5px] leading-[1.7] whitespace-pre-line text-paper/80">
                {session.description}
              </p>
            </div>
          ) : null}

          {/* meeting point + map */}
          <div className="mt-8">
            <h2 className="label mb-3 text-paper/45">Meeting point</h2>
            <p className="text-[17px] font-semibold">{session.meetingPointName}</p>
            {session.meetingPointNotes ? (
              <p className="mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-paper/60">
                {session.meetingPointNotes}
              </p>
            ) : null}
            <div className="mt-4">
              <MapPin lat={session.lat} lng={session.lng} label={session.meetingPointName} accent={hex} />
            </div>
          </div>

          {session.gearRequired ? (
            <div className="mt-8">
              <h2 className="label mb-3 text-paper/45">Bring</h2>
              <p className="max-w-[62ch] rounded-chip bg-ink-raise px-4 py-3.5 text-[14.5px] leading-relaxed text-paper/80 ring-1 ring-inset ring-ink-line">
                {session.gearRequired}
              </p>
            </div>
          ) : null}

          {/* roster */}
          <div className="mt-10">
            <div className="mb-4 flex items-end justify-between gap-3 border-b border-ink-line pb-3">
              <h2 className="display text-[22px]">
                Who&apos;s going <span className="num text-paper/40">{going.length}</span>
              </h2>
              {waiting.length ? (
                <span className="label text-paper/45">
                  <span className="num">{waiting.length}</span> on the waitlist
                </span>
              ) : null}
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
              {going.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/u/${r.userId}`}
                    className="flex items-center gap-3 rounded-chip bg-ink-raise px-3 py-3 ring-1 ring-inset ring-ink-line transition-colors duration-150 hover:ring-paper/25"
                  >
                    <Avatar name={r.user.name} src={r.user.avatarUrl} size={36} ring={r.userId === session.hostId ? hex : undefined} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[14.5px] font-medium">{r.user.name}</span>
                        {r.userId === session.hostId ? (
                          <span className="label shrink-0" style={{ color: hex }}>
                            Host
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-2">
                        {levelByUser[r.userId] ? <SkillBadge level={levelByUser[r.userId]} /> : null}
                        {vouchCounts[r.userId] ? (
                          <span className="label text-paper/40">
                            <span className="num">{vouchCounts[r.userId]}</span> vouches
                          </span>
                        ) : null}
                        {r.checkedIn ? (
                          <span className="label" style={{ color: "var(--color-water)" }}>
                            Checked in
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {waiting.length ? (
              <ul className="mt-4 flex flex-wrap items-center gap-2">
                {waiting.map((r, i) => (
                  <li key={r.id} className="flex items-center gap-2 rounded-chip px-2 py-1.5 ring-1 ring-inset ring-ink-line">
                    <span className="num text-[12px] text-paper/35">{i + 1}</span>
                    <Avatar name={r.user.name} src={r.user.avatarUrl} size={20} />
                    <span className="text-[13px] text-paper/60">{r.user.name}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {isHost ? (
            <div className="mt-10">
              <HostPanel
                sessionId={session.id}
                capacity={session.capacity}
                meetingPointNotes={session.meetingPointNotes}
                cancelled={session.status === "cancelled"}
                hasStarted={hasStarted}
                attendees={session.rsvps
                  .filter((r) => r.status !== "cancelled")
                  .map((r) => ({
                    rsvpId: r.id,
                    userId: r.userId,
                    name: r.user.name,
                    avatarUrl: r.user.avatarUrl,
                    status: r.status,
                    checkedIn: r.checkedIn,
                    skillLevel: levelByUser[r.userId] ?? null,
                  }))}
              />
            </div>
          ) : null}
        </div>

        {/* ---- rail --------------------------------------------------------- */}
        <aside className="lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:self-start">
          <div className="space-y-3">
            {user ? (
              <RsvpButton sessionId={session.id} view={view} />
            ) : (
              <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
                <p className="label text-paper/50">Not signed in</p>
                <p className="mt-1.5 text-[15px] text-paper/75">
                  An email is all it takes, and you land back here.
                </p>
                <Link
                  href="/join"
                  className="mt-3 block rounded-chip bg-air px-4 py-2.5 text-center text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#ff5da6]"
                >
                  Sign in to join
                </Link>
              </div>
            )}

            {/* host card + contact, since there are no DMs in this MVP */}
            <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
              <p className="label mb-3 text-paper/45">Hosted by</p>
              <Link href={`/u/${session.host.id}`} className="flex items-center gap-3">
                <Avatar name={session.host.name} src={session.host.avatarUrl} size={44} ring={hex} />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold">{session.host.name}</span>
                  {levelByUser[session.host.id] ? (
                    <span className="mt-1.5 block">
                      <SkillBadge level={levelByUser[session.host.id]} />
                    </span>
                  ) : null}
                </span>
              </Link>
              {session.host.bio ? (
                <p className="mt-3 text-[13.5px] leading-relaxed text-paper/55">{session.host.bio}</p>
              ) : null}
              <ContactHost email={session.host.email} />
            </div>

            <Link
              href={`/crews/${session.crew.slug}`}
              className="block rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line transition-colors duration-150 hover:ring-paper/25"
              style={{ borderLeft: `3px solid ${hex}` }}
            >
              <p className="label text-paper/45">Crew</p>
              <p className="mt-1.5 text-[15px] font-semibold">{session.crew.name}</p>
              <p className="mt-1 text-[13px] text-paper/50">
                <span className="num">{session.crew.memberCount}</span> members · {session.crew.metro}
              </p>
            </Link>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

function Reading({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="bg-ink-raise px-3.5 py-3.5">
      <dt className="label text-paper/40">{label}</dt>
      <dd className="num mt-2 text-[17px] leading-tight font-semibold" style={accent ? { color: accent } : undefined}>
        {value}
      </dd>
      {sub ? <dd className="num mt-1 text-[12px] leading-tight text-paper/45">{sub}</dd> : null}
    </div>
  );
}
