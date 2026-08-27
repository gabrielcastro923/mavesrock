import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getSessionsAttendedCount, getVouchesFor } from "@/server/queries";
import { Avatar } from "@/components/avatar";
import { VerifiedBadge } from "@/components/badges";
import { ProfileEditor } from "@/components/profile-editor";
import { Shell } from "@/components/ui";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import { skillRank } from "@/lib/skill";
import { formatMonthDay } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getCurrentUser();

  const user = await db.user.findUnique({
    where: { id },
    include: { memberships: { include: { crew: { include: { sport: true } } } } },
  });
  if (!user) notFound();

  const [vouches, attended, hostedCount] = await Promise.all([
    getVouchesFor(user.id),
    getSessionsAttendedCount(user.id),
    db.session.count({ where: { hostId: user.id, status: { not: "cancelled" } } }),
  ]);

  const isMe = viewer?.id === user.id;
  const memberships = [...user.memberships].sort(
    (a, b) => skillRank(b.skillLevel) - skillRank(a.skillLevel),
  );

  return (
    <Shell className="max-w-[900px] py-6 sm:py-10">
      <header className="flex flex-wrap items-start gap-5 border-b border-ink-line pb-7">
        <Avatar name={user.name} src={user.avatarUrl} size={84} />

        <div className="min-w-0 flex-1">
          <h1 className="display text-[30px] leading-none sm:text-[38px]">{user.name}</h1>
          <p className="mt-2.5 text-[13px] text-paper/45">{user.homeMetro}</p>
          {user.bio ? (
            <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-paper/75">{user.bio}</p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {user.phoneVerified ? <VerifiedBadge kind="phone" /> : null}
            {user.idVerified ? <VerifiedBadge kind="id" /> : null}
            {!user.phoneVerified && !user.idVerified ? (
              <span className="label text-paper/35">No verifications yet</span>
            ) : null}
          </div>
        </div>

        {isMe ? <ProfileEditor name={user.name} bio={user.bio} homeMetro={user.homeMetro} /> : null}
      </header>

      {/* the counters that actually mean something */}
      <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-chip bg-ink-line">
        <Stat label="Sessions attended" value={attended} />
        <Stat label="Hosted" value={hostedCount} />
        <Stat label="Vouches" value={vouches.length} />
      </dl>

      {/* cross-sport identity: every crew, with the level in each */}
      <section className="mt-10">
        <h2 className="display mb-4 text-[22px]">
          Crews <span className="num text-paper/40">{memberships.length}</span>
        </h2>
        {memberships.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {memberships.map((m) => {
              const hex = categoryHex(m.crew.sport.category);
              return (
                <li key={m.id}>
                  <Link
                    href={`/crews/${m.crew.slug}`}
                    className="block rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line transition-[box-shadow] duration-150 hover:ring-paper/25"
                    style={{ borderLeft: `3px solid ${hex}` }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold">
                          <span aria-hidden="true">{m.crew.sport.icon}</span> {m.crew.sport.name}
                        </p>
                        <p className="mt-1 text-[12.5px] text-paper/45">{m.crew.metro}</p>
                      </div>
                      <span
                        className="label shrink-0 rounded-chip px-2 py-1"
                        style={{ background: hex, color: categoryTextOn(m.crew.sport.category) }}
                      >
                        {m.skillLevel.charAt(0) + m.skillLevel.slice(1).toLowerCase()}
                      </span>
                    </div>
                    <p className="mt-3 border-t border-ink-line pt-3 text-[12.5px] text-paper/50">
                      {m.certifications || "No certifications listed"}
                      {m.yearsExperience > 0 ? (
                        <>
                          {" · "}
                          <span className="num">{m.yearsExperience}</span> yr
                        </>
                      ) : null}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-[14px] text-paper/50">Not in any crews yet.</p>
        )}
      </section>

      {/* vouches */}
      <section className="mt-10">
        <h2 className="display mb-4 text-[22px]">
          Vouches <span className="num text-paper/40">{vouches.length}</span>
        </h2>
        {vouches.length ? (
          <ul className="space-y-2">
            {vouches.map((v) => {
              const hex = categoryHex(v.sport.category);
              return (
                <li
                  key={v.id}
                  className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line"
                  style={{ borderLeft: `3px solid ${hex}` }}
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar name={v.from.name} src={v.from.avatarUrl} size={26} />
                    <Link href={`/u/${v.from.id}`} className="text-[14px] font-medium hover:underline">
                      {v.from.name}
                    </Link>
                    <span className="label" style={{ color: hex }}>
                      {v.sport.name}
                    </span>
                    <span className="num ml-auto text-[12px] text-paper/35">
                      {formatMonthDay(v.createdAt)}
                    </span>
                  </div>
                  {v.note ? (
                    <p className="mt-2.5 text-[14.5px] leading-relaxed text-paper/75">&ldquo;{v.note}&rdquo;</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="max-w-[52ch] text-[14px] text-paper/50">
            No vouches yet. They only come from people who were checked in to the same
            session, which is what makes them worth anything.
          </p>
        )}
      </section>
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-ink-raise px-4 py-4">
      <dt className="label text-paper/40">{label}</dt>
      <dd className="num mt-2 text-[26px] leading-none font-semibold">{value}</dd>
    </div>
  );
}
