import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getAdjacentCrews, getVouchCounts, sessionCardInclude } from "@/server/queries";
import { SessionCard } from "@/components/session-card";
import { Avatar } from "@/components/avatar";
import { SkillBadge } from "@/components/badges";
import { CrewMembershipControls } from "@/components/crew-membership-controls";
import { Shell, EmptyState, ButtonLink } from "@/components/ui";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import { skillRank } from "@/lib/skill";

export const dynamic = "force-dynamic";

export default async function CrewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();

  const crew = await db.crew.findUnique({
    where: { slug },
    include: {
      sport: true,
      memberships: { include: { user: true } },
    },
  });
  if (!crew) notFound();

  const hex = categoryHex(crew.sport.category);

  const [sessions, adjacent, vouchCounts, myMembership] = await Promise.all([
    db.session.findMany({
      where: { crewId: crew.id, startsAt: { gt: new Date() }, status: { not: "cancelled" } },
      include: sessionCardInclude,
      orderBy: { startsAt: "asc" },
    }),
    getAdjacentCrews(crew.id, 3),
    getVouchCounts(crew.memberships.map((m) => m.userId)),
    user
      ? db.membership.findUnique({ where: { userId_crewId: { userId: user.id, crewId: crew.id } } })
      : Promise.resolve(null),
  ]);

  // Most experienced first: this list is how you decide whether a crew is for you.
  const members = [...crew.memberships].sort(
    (a, b) => skillRank(b.skillLevel) - skillRank(a.skillLevel) || a.user.name.localeCompare(b.user.name),
  );

  return (
    <Shell className="py-6 sm:py-10">
      <Link href="/crews" className="label mb-5 inline-block text-paper/45 transition-colors duration-150 hover:text-paper">
        All crews
      </Link>

      <header className="border-b border-ink-line pb-6">
        <span
          className="label inline-flex items-center gap-2 rounded-chip px-2 py-1"
          style={{ background: hex, color: categoryTextOn(crew.sport.category) }}
        >
          <span aria-hidden="true">{crew.sport.icon}</span>
          {crew.sport.name}
        </span>
        <h1 className="display mt-4 text-[34px] leading-[0.98] sm:text-[46px]">{crew.name}</h1>
        <p className="mt-4 max-w-[62ch] text-[15.5px] leading-relaxed text-paper/70">{crew.description}</p>
        <p className="mt-4 text-[13px] text-paper/45">
          <span className="num">{crew.memberCount}</span> members · <span className="num">{sessions.length}</span> upcoming · {crew.metro}
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-10">
        <div className="min-w-0">
          <h2 className="display mb-4 text-[22px]">Upcoming</h2>
          {sessions.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {sessions.map((s) => (
                <SessionCard key={s.id} session={s} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nothing on the calendar"
              body="This crew has members but no sessions booked. Somebody has to go first — it may as well be whoever reads this."
              action={<ButtonLink href="/sessions/new">Post a session</ButtonLink>}
            />
          )}

          <h2 className="display mt-12 mb-4 text-[22px]">
            Members <span className="num text-paper/40">{members.length}</span>
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {members.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/u/${m.userId}`}
                  className="flex items-center gap-3 rounded-chip bg-ink-raise px-3 py-3 ring-1 ring-inset ring-ink-line transition-[box-shadow] duration-150 hover:ring-paper/25"
                >
                  <Avatar name={m.user.name} src={m.user.avatarUrl} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-medium">{m.user.name}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2">
                      <SkillBadge level={m.skillLevel} />
                      {m.certifications ? (
                        <span className="truncate text-[12px] text-paper/40">{m.certifications}</span>
                      ) : null}
                      {vouchCounts[m.userId] ? (
                        <span className="label text-paper/40">
                          <span className="num">{vouchCounts[m.userId]}</span> vouches
                        </span>
                      ) : null}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-[calc(var(--nav-h)+24px)] lg:self-start">
          {user ? (
            <CrewMembershipControls
              crewId={crew.id}
              accent={hex}
              membership={
                myMembership
                  ? { skillLevel: myMembership.skillLevel, certifications: myMembership.certifications }
                  : null
              }
            />
          ) : (
            <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
              <p className="text-[14px] text-paper/70">Sign in to join this crew.</p>
              <ButtonLink href="/join" className="mt-3 w-full">
                Sign in
              </ButtonLink>
            </div>
          )}

          {/* The cross-sport module. This is the differentiator, made concrete. */}
          {adjacent.length ? (
            <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
              <p className="label text-paper/45">Also in this crew</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-paper/60">
                Where these people turn up when they are not doing {crew.sport.name.toLowerCase()}.
              </p>
              <ul className="mt-3 space-y-1.5">
                {adjacent.map(({ crew: other, count }) => {
                  const otherHex = categoryHex(other.sport.category);
                  return (
                    <li key={other.id}>
                      <Link
                        href={`/crews/${other.slug}`}
                        className="flex items-center gap-3 rounded-chip px-2.5 py-2.5 transition-colors duration-150 hover:bg-ink"
                        style={{ borderLeft: `3px solid ${otherHex}` }}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-medium">
                            <span aria-hidden="true">{other.sport.icon}</span> {other.sport.name}
                          </span>
                          <span className="text-[12px] text-paper/45">{other.metro}</span>
                        </span>
                        <span className="num shrink-0 text-[15px] font-semibold" style={{ color: otherHex }}>
                          {count}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-[12px] text-paper/35">
                Shared members. No other app in this category knows these numbers exist.
              </p>
            </div>
          ) : null}
        </aside>
      </div>
    </Shell>
  );
}
