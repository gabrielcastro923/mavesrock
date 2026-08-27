import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getMyMemberships } from "@/server/queries";
import { PostSessionForm } from "@/components/post-session-form";
import { Shell, EmptyState, ButtonLink } from "@/components/ui";
import { SKILL_LABEL } from "@/lib/skill";

export const dynamic = "force-dynamic";

/** Next Saturday at 07:00 Miami time — the single most likely answer. */
function defaultStart(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  const weekday = get("weekday");
  const map: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const delta = (6 - (map[weekday] ?? 0) + 7) % 7 || 7;

  const d = new Date(`${get("year")}-${get("month")}-${get("day")}T00:00:00`);
  d.setDate(d.getDate() + delta);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T07:00`;
}

export default async function NewSessionPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/join");

  const memberships = await getMyMemberships(user.id);

  return (
    <Shell className="max-w-[720px] py-6 sm:py-10">
      <Link
        href="/sessions"
        className="label mb-5 inline-block text-paper/45 transition-colors duration-150 hover:text-paper"
      >
        Cancel
      </Link>

      <h1 className="display text-[34px] sm:text-[44px]">Post a session</h1>
      <p className="mt-3 max-w-[52ch] text-[15px] text-paper/60">
        Six fields. A date and a place with your name on it is worth more than any
        amount of &ldquo;anyone want to dive sometime?&rdquo;
      </p>

      <div className="mt-8">
        {memberships.length ? (
          <PostSessionForm
            defaultStart={defaultStart()}
            crews={memberships.map((m) => ({
              id: m.crewId,
              sportName: m.crew.sport.name,
              sportIcon: m.crew.sport.icon,
              metro: m.crew.metro,
              category: m.crew.sport.category,
              yourLevel: SKILL_LABEL[m.skillLevel],
            }))}
          />
        ) : (
          <EmptyState
            title="Join a crew first"
            body="Sessions are posted into a crew, so people who care about that sport actually see them. Pick one and come straight back."
            action={<ButtonLink href="/crews">Browse crews</ButtonLink>}
          />
        )}
      </div>
    </Shell>
  );
}
