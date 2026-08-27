import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Shell } from "@/components/ui";
import { categoryHex, categoryTextOn, CATEGORIES, CATEGORY_LABEL } from "@/lib/sports";

export const dynamic = "force-dynamic";

export default async function CrewsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/join");

  const [crews, mine, upcoming] = await Promise.all([
    db.crew.findMany({ include: { sport: true }, orderBy: { name: "asc" } }),
    db.membership.findMany({ where: { userId: user.id }, select: { crewId: true } }),
    db.session.groupBy({
      by: ["crewId"],
      where: { startsAt: { gt: new Date() }, status: { not: "cancelled" } },
      _count: { _all: true },
    }),
  ]);

  const mineSet = new Set(mine.map((m) => m.crewId));
  const upcomingByCrew = Object.fromEntries(upcoming.map((u) => [u.crewId, u._count._all]));

  return (
    <Shell className="py-6 sm:py-10">
      <header className="mb-8">
        <p className="label text-paper/45">One sport, one metro, one group of people</p>
        <h1 className="display mt-2.5 text-[34px] sm:text-[44px]">Crews</h1>
      </header>

      {CATEGORIES.map((category) => {
        const group = crews.filter((c) => c.sport.category === category);
        if (!group.length) return null;
        const hex = categoryHex(category);

        return (
          <section key={category} className="mb-10">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ background: hex }} aria-hidden="true" />
              <h2 className="label text-paper/60">{CATEGORY_LABEL[category]}</h2>
              <span className="h-px flex-1 bg-ink-line" aria-hidden="true" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.map((crew) => {
                const joined = mineSet.has(crew.id);
                return (
                  <Link
                    key={crew.id}
                    href={`/crews/${crew.slug}`}
                    className="group block rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line transition-[box-shadow] duration-150 hover:ring-paper/25"
                    style={{ borderLeft: `3px solid ${hex}` }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="label text-paper/45">
                          <span aria-hidden="true">{crew.sport.icon}</span> {crew.metro}
                        </span>
                        <h3 className="mt-2 text-[16px] font-semibold">{crew.sport.name}</h3>
                      </div>
                      {joined ? (
                        <span
                          className="label shrink-0 rounded-chip px-2 py-1"
                          style={{ background: hex, color: categoryTextOn(category) }}
                        >
                          Joined
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-[13.5px] leading-relaxed text-paper/55">
                      {crew.description}
                    </p>

                    <p className="mt-3 border-t border-ink-line pt-3 text-[12.5px] text-paper/45">
                      <span className="num">{crew.memberCount}</span> members ·{" "}
                      <span className="num" style={{ color: upcomingByCrew[crew.id] ? "var(--color-paper)" : undefined }}>
                        {upcomingByCrew[crew.id] ?? 0}
                      </span>{" "}
                      upcoming
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </Shell>
  );
}
