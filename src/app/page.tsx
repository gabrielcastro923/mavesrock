import Link from "next/link";
import { redirect } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { getCurrentUser } from "@/lib/auth";
import { getSports, getSessionCountsBySport, getUpcomingSessions } from "@/server/queries";
import { SportPicker } from "@/components/sport-picker";
import { SessionCard } from "@/components/session-card";
import { Hero } from "@/components/hero";
import { Shell } from "@/components/ui";
import { EmailCapture } from "@/components/email-capture";
import { spotsLeft } from "@/lib/rsvp";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) redirect("/sessions");

  const [sports, counts, upcoming] = await Promise.all([
    getSports(),
    getSessionCountsBySport(),
    getUpcomingSessions({ take: 40 }),
  ]);

  const pickerSessions = upcoming.map((s) => ({
    id: s.id,
    title: s.title,
    startsAt: s.startsAt.toISOString(),
    sportSlug: s.crew.sport.slug,
    sportIcon: s.crew.sport.icon,
    category: s.crew.sport.category,
    meetingPointName: s.meetingPointName,
    spotsLeft: spotsLeft(s.capacity, s.rsvps),
    hostName: s.host.name,
  }));

  const nextSix = upcoming.slice(0, 6);

  return (
    <>
      <Hero />

      {/* --- the interactive proof, before any marketing copy ---------------- */}
      <section id="pick" className="scroll-mt-16 border-t border-ink-line bg-ink py-16 sm:py-24">
        <Shell>
          <SportPicker sports={sports} sessions={pickerSessions} counts={counts} />
        </Shell>
      </section>

      {/* --- the manifesto --------------------------------------------------- */}
      <section className="border-t border-ink-line bg-paper py-16 text-ink sm:py-24">
        <Shell>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div>
              <h2 className="display text-[36px] leading-[0.95] text-balance sm:text-[54px]">
                The hardest part of diving
                <br />
                is finding one other person
                <br />
                who already knows how.
              </h2>

              <div className="mt-8 max-w-[60ch] space-y-5 text-[16px] leading-[1.65] text-ink/75 sm:text-[17px]">
                <p>
                  Here is the thing nobody building for this market seems to have
                  noticed. The problem is not that people cannot find a guide.
                  Guides are easy. There are twelve shops between here and
                  Islamorada that will happily take your money, put you on a boat
                  with eight strangers and hold your hand through a forty foot
                  reef dive you could have done in your sleep.
                </p>
                <p>
                  The problem is the other thing. You are certified. You have a
                  hundred logged dives, your own gear, and a plan. You want{" "}
                  <em className="not-italic" style={{ boxShadow: "inset 0 -0.45em 0 rgba(0,165,196,0.28)" }}>
                    one competent buddy
                  </em>{" "}
                  so you can go do it properly. And that person is impossible to
                  find, because there is nowhere they are standing.
                </p>
                <p>
                  So you fall back on the group chat. Forty-one people, four of
                  whom dive, none of whom are free on Saturday, and a message
                  from March that nobody answered. Or Instagram, where you can
                  watch strangers do the exact thing you want to be doing, and
                  the only available action is a heart.
                </p>
                <p>
                  Both of those are broadcast tools. They are very good at
                  telling a lot of people something and very bad at getting two
                  specific people to the same boat ramp at 6:40 on a Saturday.
                  That second thing is a scheduling problem wearing a social
                  problem&apos;s clothes, and it needs different machinery.
                </p>
              </div>
            </div>

            <div className="lg:pt-4">
              <div className="border-t-2 border-ink pt-6">
                <p className="display text-[22px] sm:text-[26px]">So: no feed.</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
                  There is nothing here to scroll. The only object in {BRAND.name}{" "}
                  is a session — a real activity, in a real place, on a real date,
                  with somebody&apos;s name on it, a number of seats, and a skill
                  floor.
                </p>
              </div>

              <div className="mt-8 border-t border-ink/20 pt-6">
                <p className="display text-[22px] sm:text-[26px]">A skill floor is not gatekeeping.</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
                  It is the difference between a good day and a rescue. If a
                  session says advanced and up, that is the host telling you what
                  the conditions demand — and it means when you do turn up, the
                  people next to you can handle them. Everyone posts sessions at
                  every level, including theirs.
                </p>
              </div>

              <div className="mt-8 border-t border-ink/20 pt-6">
                <p className="display text-[22px] sm:text-[26px]">Nobody does one sport.</p>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/70">
                  The same person spearfishes, kites, rides and skis. Every app in
                  this category is built for one of those and loses the person the
                  moment the wind drops. Your profile here carries all of your
                  crews and your level in each, so the freedivers who already
                  trust you are one tap from the ones who ride.
                </p>
              </div>
            </div>
          </div>
        </Shell>
      </section>

      {/* --- real sessions, from the real database --------------------------- */}
      <section className="border-t border-ink-line bg-ink py-16 sm:py-24">
        <Shell>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink-line pb-4">
            <div>
              <p className="label text-paper/45">Not a mockup</p>
              <h2 className="display mt-2.5 text-[32px] sm:text-[44px]">The next six, right now</h2>
            </div>
            <p className="max-w-[36ch] text-[14px] text-paper/50">
              Everything below is on the calendar. Dates, hosts and seats are live —
              this is the same list members see when they open the app.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {nextSix.map((s) => (
              <SessionCard key={s.id} session={s} />
            ))}
          </div>

          <div className="mt-6">
            <Link href="/join" className="label text-paper/55 underline underline-offset-4 hover:text-paper">
              Sign in to see all {counts ? Object.values(counts).reduce((a, b) => a + b, 0) : ""} of them
            </Link>
          </div>
        </Shell>
      </section>

      {/* --- email capture --------------------------------------------------- */}
      <section className="border-t border-ink-line bg-ink-deep py-16 sm:py-24">
        <Shell>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-end lg:gap-16">
            <div>
              <h2 className="display text-[34px] leading-[0.95] text-balance sm:text-[50px]">
                Nobody goes alone.
              </h2>
              <p className="mt-4 max-w-[48ch] text-[16px] leading-relaxed text-paper/60">
                Drop your email and you are in. No password to invent, nothing to
                verify, no welcome sequence. You will land on the crew picker with
                whatever sports you tapped up there already selected.
              </p>
            </div>
            <EmailCapture />
          </div>
        </Shell>
      </section>

      <footer className="border-t border-ink-line bg-ink-deep py-10">
        <Shell className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="display text-[16px]">{BRAND.name}</span>
          <span className="text-[13px] text-paper/40">{BRAND.metro} · South Florida</span>
          <span className="ml-auto text-[13px] text-paper/40">
            An MVP. No payments, no DMs, no feed — on purpose.
          </span>
        </Shell>
      </footer>
    </>
  );
}
