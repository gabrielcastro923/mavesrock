import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { Onboarding } from "@/components/onboarding";
import { EmailCapture } from "@/components/email-capture";
import { Shell } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ sports?: string }>;
}) {
  const { sports } = await searchParams;
  const user = await getCurrentUser();
  const preselected = (sports ?? "").split(",").map((s) => s.trim()).filter(Boolean);

  // Not signed in: the email step. It carries the sport picks straight through.
  if (!user) {
    return (
      <Shell className="flex min-h-[70svh] max-w-[560px] flex-col justify-center py-12">
        <p className="label text-paper/45">{BRAND.name}</p>
        <h1 className="display mt-3 text-[34px] sm:text-[44px]">Sign in, or start</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-paper/60">
          Same box for both. If we have not seen this address before we make you an
          account on the spot — no password to invent, nothing to confirm.
          {preselected.length ? (
            <>
              {" "}
              Your{" "}
              <span className="text-paper">
                {preselected.length} {preselected.length === 1 ? "sport" : "sports"}
              </span>{" "}
              will be waiting on the next screen.
            </>
          ) : null}
        </p>
        <div className="mt-6">
          <EmailCapture />
        </div>
      </Shell>
    );
  }

  const existingMemberships = await db.membership.count({ where: { userId: user.id } });
  if (existingMemberships > 0) redirect("/sessions");

  const crews = await db.crew.findMany({
    include: {
      sport: true,
      _count: { select: { sessions: true } },
    },
    orderBy: { name: "asc" },
  });

  const upcomingCounts = await db.session.groupBy({
    by: ["crewId"],
    where: { startsAt: { gt: new Date() }, status: { not: "cancelled" } },
    _count: { _all: true },
  });
  const upcomingByCrew = Object.fromEntries(upcomingCounts.map((c) => [c.crewId, c._count._all]));

  const metros = [...new Set(crews.map((c) => c.metro))].sort();

  return (
    <Shell className="py-8 sm:py-12">
      <div className="max-w-[900px]">
        <p className="label text-paper/45">Welcome, {user.name}</p>
        <h1 className="display mt-3 mb-8 text-[24px] text-paper/50 sm:text-[28px]">
          Three questions and you are in
        </h1>

        <Onboarding
          defaultMetro={user.homeMetro || BRAND.metro}
          metros={metros.length ? metros : [BRAND.metro]}
          preselectedSports={preselected}
          crews={crews.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            metro: c.metro,
            memberCount: c.memberCount,
            sportSlug: c.sport.slug,
            sportName: c.sport.name,
            sportIcon: c.sport.icon,
            category: c.sport.category,
            upcoming: upcomingByCrew[c.id] ?? 0,
          }))}
        />
      </div>
    </Shell>
  );
}
