import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sessionCardInclude } from "@/server/queries";
import { SessionCard } from "@/components/session-card";
import { VouchPrompt } from "@/components/vouch-prompt";
import { PromotionNotice } from "@/components/promotion-notice";
import { Shell, EmptyState, ButtonLink, Button } from "@/components/ui";
import { Avatar } from "@/components/avatar";
import { categoryHex } from "@/lib/sports";
import { waitlistPosition } from "@/lib/rsvp";
import { signOut } from "@/server/actions/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/join");

  const now = new Date();

  const [myRsvps, hosting, pastRsvps, myVouchesGiven] = await Promise.all([
    db.rSVP.findMany({
      where: {
        userId: user.id,
        status: { in: ["going", "waitlist"] },
        session: { startsAt: { gt: now } },
      },
      include: { session: { include: sessionCardInclude } },
      orderBy: { session: { startsAt: "asc" } },
    }),
    db.session.findMany({
      where: { hostId: user.id, startsAt: { gt: now } },
      include: sessionCardInclude,
      orderBy: { startsAt: "asc" },
    }),
    db.rSVP.findMany({
      where: { userId: user.id, checkedIn: true, session: { startsAt: { lt: now } } },
      include: {
        session: {
          include: {
            crew: { include: { sport: true } },
            rsvps: { where: { checkedIn: true }, include: { user: true } },
          },
        },
      },
      orderBy: { session: { startsAt: "desc" } },
    }),
    db.vouch.findMany({ where: { fromUserId: user.id }, select: { toUserId: true, sportId: true } }),
  ]);

  const going = myRsvps.filter((r) => r.status === "going");
  const waitlisted = myRsvps.filter((r) => r.status === "waitlist");
  const promotions = myRsvps.filter((r) => r.promoted && r.status === "going");

  // Who this person can still vouch for: checked in together, not yet vouched.
  const vouchedKeys = new Set(myVouchesGiven.map((v) => `${v.toUserId}:${v.sportId}`));

  return (
    <Shell className="py-6 sm:py-10">
      <header className="mb-8 flex flex-wrap items-center gap-4 border-b border-ink-line pb-6">
        <Avatar name={user.name} src={user.avatarUrl} size={52} />
        <div className="min-w-0">
          <h1 className="display text-[28px] leading-none sm:text-[36px]">{user.name}</h1>
          <p className="mt-2 text-[13px] text-paper/45">{user.email}</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <ButtonLink href={`/u/${user.id}`} tone="quiet">
            Public profile
          </ButtonLink>
          <form action={signOut}>
            <Button tone="danger" type="submit">
              Sign out
            </Button>
          </form>
        </div>
      </header>

      {promotions.length ? (
        <div className="mb-8 space-y-2">
          {promotions.map((r) => (
            <PromotionNotice key={r.id} rsvpId={r.id} sessionId={r.sessionId} title={r.session.title} />
          ))}
        </div>
      ) : null}

      {/* ---- going ---------------------------------------------------------- */}
      <section className="mb-12">
        <div className="mb-4 flex items-end justify-between gap-3 border-b border-ink-line pb-3">
          <h2 className="display text-[24px]">
            You&apos;re going to <span className="num text-paper/40">{going.length}</span>
          </h2>
          {waitlisted.length ? (
            <span className="label text-paper/45">
              <span className="num">{waitlisted.length}</span> on waitlists
            </span>
          ) : null}
        </div>

        {going.length || waitlisted.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {going.map((r) => (
              <SessionCard key={r.id} session={r.session} yourStatus="going" />
            ))}
            {waitlisted.map((r) => (
              <div key={r.id} className="relative">
                <SessionCard session={r.session} yourStatus="waitlist" />
                <p className="mt-1.5 px-1 text-[12px] text-paper/45">
                  Number{" "}
                  <span className="num" style={{ color: "var(--color-land)" }}>
                    {waitlistPosition(r.session.rsvps, user.id) ?? 1}
                  </span>{" "}
                  in the queue.
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Nothing booked"
            body="The feed is chronological and your crews have things on it. Pick one, or post the session you actually want to do."
            action={
              <>
                <ButtonLink href="/sessions">Browse sessions</ButtonLink>
                <ButtonLink href="/sessions/new" tone="ghost">
                  Post one
                </ButtonLink>
              </>
            }
          />
        )}
      </section>

      {/* ---- hosting -------------------------------------------------------- */}
      <section className="mb-12">
        <div className="mb-4 flex items-end justify-between gap-3 border-b border-ink-line pb-3">
          <h2 className="display text-[24px]">
            You&apos;re hosting <span className="num text-paper/40">{hosting.length}</span>
          </h2>
          <Link href="/sessions/new" className="label text-paper/50 underline underline-offset-4 hover:text-paper">
            Post another
          </Link>
        </div>

        {hosting.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {hosting.map((s) => (
              <SessionCard key={s.id} session={s} yourStatus="going" />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Not hosting anything"
            body="Hosting is not a commitment to teach anyone. It is putting a date and a place on the board so the people who already know how can turn up."
            action={<ButtonLink href="/sessions/new">Post a session</ButtonLink>}
          />
        )}
      </section>

      {/* ---- past + vouching ------------------------------------------------ */}
      <section>
        <div className="mb-4 border-b border-ink-line pb-3">
          <h2 className="display text-[24px]">
            Past sessions <span className="num text-paper/40">{pastRsvps.length}</span>
          </h2>
          <p className="mt-1.5 max-w-[58ch] text-[13.5px] text-paper/50">
            Only sessions you were actually checked in to. Vouching is limited to the
            people who were there with you — that limit is the whole reason a vouch
            is worth reading.
          </p>
        </div>

        {pastRsvps.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {pastRsvps.map((r) => {
              const hex = categoryHex(r.session.crew.sport.category);
              const candidates = r.session.rsvps
                .filter((other) => other.userId !== user.id)
                .map((other) => ({
                  userId: other.userId,
                  name: other.user.name,
                  avatarUrl: other.user.avatarUrl,
                  alreadyVouched: vouchedKeys.has(`${other.userId}:${r.session.crew.sportId}`),
                }));

              return (
                <VouchPrompt
                  key={r.id}
                  sessionId={r.sessionId}
                  sessionTitle={r.session.title}
                  sportName={r.session.crew.sport.name}
                  accent={hex}
                  candidates={candidates}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No completed sessions yet"
            body="Once a host checks you in, the session shows up here and you can vouch for the people you went with."
          />
        )}
      </section>
    </Shell>
  );
}
