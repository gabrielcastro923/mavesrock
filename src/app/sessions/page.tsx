import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getMyCrewIds, getSports, sessionCardInclude } from "@/server/queries";
import { SessionFeed } from "@/components/session-feed";
import { Shell } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { nowMs } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SessionsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/join");

  const crewIds = await getMyCrewIds(user.id);

  const [mine, adjacent, sports, myRsvps] = await Promise.all([
    db.session.findMany({
      where: { startsAt: { gt: new Date() }, status: { not: "cancelled" }, crewId: { in: crewIds } },
      include: sessionCardInclude,
      orderBy: { startsAt: "asc" },
    }),
    db.session.findMany({
      where: { startsAt: { gt: new Date() }, status: { not: "cancelled" }, crewId: { notIn: crewIds } },
      include: sessionCardInclude,
      orderBy: { startsAt: "asc" },
      take: 12,
    }),
    getSports(),
    db.rSVP.findMany({
      where: { userId: user.id, status: { in: ["going", "waitlist"] } },
      select: { sessionId: true, status: true },
    }),
  ]);

  const yourRsvps = Object.fromEntries(
    myRsvps.map((r) => [r.sessionId, r.status as "going" | "waitlist"]),
  );

  return (
    <Shell className="py-6 sm:py-10">
      <header className="mb-6">
        <p className="label text-paper/45">
          {user.homeMetro || BRAND.metro} · what happens next
        </p>
        <h1 className="display mt-2.5 text-[34px] sm:text-[44px]">Sessions</h1>
      </header>

      <SessionFeed
        mine={mine}
        adjacent={adjacent}
        yourRsvps={yourRsvps}
        sports={sports}
        hasCrews={crewIds.length > 0}
        now={nowMs()}
      />
    </Shell>
  );
}
