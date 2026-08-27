# Maverock

**Nobody goes alone.**

A local-first platform for people who do adrenaline and outdoor sports, built
around one job: turning *"I want to go do this thing"* into *"I am going, on
this date, with these people."*

The atomic unit is a **Session** — a specific activity, at a specific place, on
a specific date, with a named host, a capacity and a skill floor. There is no
feed, no directory, no likes and no DMs. Profiles and crews exist only to make
sessions findable and trustworthy.

The founding observation, which everything here is built from:

> "When I go scuba diving, it's so tough to get a buddy to come that knows how,
> and I don't want a guide — I know what I'm doing."

Guides are easy to find. A competent peer at your level, free on Saturday, is
not. That is the entire product.

---

## Running it

```bash
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

Then open http://localhost:3000.

`npm install` runs `prisma generate` automatically, so the client is always in
place. The database is a SQLite file at `./dev.db` — no Docker, no external
service, no API keys anywhere in the stack.

### Signing in

There are no passwords. Enter any email; if we have not seen it before, an
account is created on the spot and you land in onboarding. Existing seeded
accounts sign straight in.

The fullest demo account is **`anouk.visser@example.com`** — six crews, hosting
one session, going to seven, on one waitlist, and with a past session she was
checked in to (so the vouch flow has something to work with).

### Switching users while developing

The header has a yellow **DEV** button. It opens the full seeded roster and
switches the session cookie to whoever you click, so you can flip between the
host view and the attendee view of the same session without signing out.

It is development-only in two independent ways: the roster is only queried when
`NODE_ENV !== "production"`, and the `switchUser` server action throws if it is
ever called in production.

Useful accounts for specific states:

| To see | Sign in as | Go to |
| --- | --- | --- |
| Host controls, check-in toggles, cancel | `freya.lindqvist@example.com` | her past Blue Heron night dive |
| Blocked by a skill floor, with a suggested alternative | `bruno.tavares@example.com` | "Pompano drop-off, beach entry at first light" |
| A full session with a waitlist | anyone | "Early dive at Blue Heron, slack tide 6:40am" |
| Vouching | `danny.okafor@example.com` | `/me`, past sessions |

### Other commands

```bash
npm run build     # production build
npm run seed      # wipe and re-seed (deterministic — same world every time)
npm run lint
npx prisma studio # browse the database
```

---

## What's here

| Route | What it is |
| --- | --- |
| `/` | Landing. Video hero with the wordmark knocked out of it, a live sport picker running against the real database, the manifesto, the next six real sessions, email capture. |
| `/join` | Sign-in, then three-step onboarding: metro → crews → a skill level per crew. |
| `/sessions` | The home screen. Chronological, filterable by sport, date range, skill floor and availability, with a separate Trips tab. |
| `/sessions/[id]` | Full detail, map pin, gear, roster with skill levels and vouch counts, RSVP in all its states, plus the host panel. |
| `/sessions/new` | Post a session. Six required fields, everything else collapsed. |
| `/crews` | All crews, grouped by canopy category. |
| `/crews/[slug]` | One crew: members with levels, upcoming sessions, join/leave, and the cross-sport "also in this crew" module. |
| `/u/[id]` | Profile: every crew with a skill badge and certs, vouches, verification badges. Editable inline when it's yours. |
| `/me` | Dashboard: going to / hosting / past, with waitlist positions, promotion notices and the vouch prompt. |

### The rules, enforced server-side

These live in server actions, not in the UI, because the UI is a suggestion and
the server is the truth:

- **Skill floors are a hard gate.** Checked against your level *in that crew's
  sport*, not a global level. Being an expert diver says nothing about your bike
  handling. A blocked RSVP always offers a session in the same crew you *can*
  join, rather than being a dead end.
- **Over-capacity RSVPs become waitlist places**, in arrival order.
- **A cancellation promotes the first person on the waitlist automatically** and
  flags it, so it shows on their dashboard. Raising a session's capacity pulls
  people across the same way.
- **Only the host** can cancel or edit a session, or check attendees in.
- **You can only vouch for someone you were both checked in with**, on a session
  that has already happened. Vouches are per-sport.

---

## Decisions I made where the brief was ambiguous

**The two assets were not in the directory.** `logo.png` and `hero.mp4` were
never dropped in, so both have stand-ins:

- The mark at `public/logo.svg` is a hand-authored placeholder — dog with its
  head thrown back, howling at an eight-pointed compass star, four-leaf clover
  in the curled tail. To swap in the real artwork, put `logo.png` in `public/`
  and change the one line in `src/lib/brand.ts`. Nothing else references it.
- **There is no hero video, so the hero falls back to a canopy.** The hero still
  mounts a real `<video>` — `autoPlay muted loop playsInline preload="metadata"`,
  scaled up slightly so no letterbox bars show — but it probes for `/hero.mp4`
  first and only renders it if the file exists. Drop a clip in at
  `public/hero.mp4` (and optionally `public/hero-poster.jpg`) and footage plays
  through the letterforms with no code change. Until then the knockout reveals a
  ram-air canopy: flat panels in the four canopy colours, which is the material
  the whole palette is derived from. That felt more honest than a stock sky
  gradient pretending to be footage.

**Kitesurfing is categorised as `air`, not `water`.** It is the only canopy
sport in the list, and the category taxonomy needed air to mean something.

**A non-member counts as `CURIOUS`.** The brief says you cannot RSVP above your
skill in that crew's sport, but says nothing about someone with no membership at
all. Treating them as "no level" would have made every session in a crew you
have not joined unreachable, which kills the "next door" discovery path. So a
non-member is treated as curious, and joining a session joins the crew — at
`CURIOUS`, never at the session's floor, because the app should not invent a
skill level on somebody's behalf.

**Twelve crews from ten sports** means two sports get a second metro: Palm Beach
Scuba (Blue Heron Bridge is in Riviera Beach) and Keys Spearfishing (Alligator
Reef is in Islamorada). Both are real, and it makes the "drive an hour for
better water" reality of South Florida part of the model.

**All times are pinned to `America/New_York`,** not the viewer's clock. Every
session is in South Florida and a meeting time that shifts with your laptop's
timezone is worse than useless when the point is being at the ramp at 6:40.

**Prisma 6, not 7.** Prisma 7 moves the datasource URL into `prisma.config.ts`
and requires a driver adapter, which for SQLite means a native `better-sqlite3`
build — one more thing that can fail on `npm install`. The brief said this has to
run first try, so this uses the stable line with the built-in SQLite engine.

**Sessions count.** 30 upcoming across the next six weeks, as specified, *plus*
the two past sessions with check-ins recorded — 32 rows in total.

**Cancelling a session is soft.** The roster stays visible so people can see what
happened, rather than the session vanishing out from under them.

**No `Sport → user skill` denormalisation.** Skill lives only on `Membership`,
which is what makes the same person an expert spearo and a beginner on a bike.

---

## Design

The full design plan, written before any component code and audited against the
brief's banned list, is in [`DESIGN.md`](./DESIGN.md). The short version:

**Canopy over instrument.** A dark, tightly-set, data-dense ground — a dive
computer at 30m — interrupted by flat blocks of parachute-canopy colour that
always *mean* something. Colour is the sport taxonomy: cyan is water, magenta is
air, amber is land, ice is snow. Every card edge, filter chip and crew badge
pulls from it, so the feed is readable as colour before it is readable as text.

Two faces: **Archivo** for display, run wide on its width axis because the hero
wordmark has to hold up knocked out of moving video and wide counters show more
footage. **IBM Plex Sans** for body, chosen for its numerals — every number in
the UI is set in `tabular-nums`, because this app is a wall of times, depths and
capacities.

Motion is spent in one place: the hero. The wordmark is knocked out of an ink
plate with an SVG `<mask>` (not `background-clip`, which does not work over a
`<video>`), sized from a real text measurement so it spans 88% of the viewport at
any width. On scroll, one continuous scroll-driven transition takes it into the
nav as the logotype. Everywhere else, motion is 140ms state changes and nothing
that moves on its own. `prefers-reduced-motion` is respected throughout.

---

## Explicitly not built

Payments, dating, chat/DMs, push or email, activity tracking, an infinite feed,
likes, follower counts, an admin panel, analytics, native apps. "Contact host"
reveals the host's email and that is the whole messaging system.

---

## What I'd build next

**In priority order, and the first one is not close.**

1. **Solve the cold start for real.** Everything here assumes a populated Miami.
   The actual first version of this launches into an empty city, and the honest
   answer is that it has to be seeded by hand: find the twenty people who already
   organise these trips in group chats, and give them a tool that is better than
   a group chat for the one thing they do weekly. Product-wise that means
   **recurring sessions** (the Wednesday beer-can race is not a one-off) and a
   **share card** that renders a session as an image worth pasting into the group
   chat it is replacing. Growth here is a wedge into existing chats, not a
   download.

2. **Notifications, which the MVP deliberately omits and the product needs.**
   Specifically three: you came off a waitlist, the host cancelled, and it is
   tomorrow morning and here is the meeting point. Everything else can wait.
   Waitlist promotion currently surfaces only when you next open the dashboard,
   which is exactly the wrong place for time-sensitive news.

3. **Weather and conditions on the session card.** These sports are entirely
   governed by wind, swell, tide and viz, and every host in the seed is already
   writing conditions into the title by hand — "slack tide 6:40am", "forecast says
   18-22 east". That is a signal that the data belongs in the model. NOAA and
   buoy data are free. A kite session that shows the wind forecast for its own
   date and time is worth more than any social feature on this list.

4. **Make the skill floor self-correcting.** Right now people self-report, and
   self-reporting drifts. Check-ins plus vouches are already the raw material for
   an earned level: someone with eight checked-in advanced dives and four vouches
   is advanced whatever their profile says. Show hosts a confidence signal rather
   than auto-promoting anyone — the floor exists for safety and should not be
   quietly moved by an algorithm.

5. **Trip logistics, carefully.** Trips are currently just multi-day sessions,
   which is right for an MVP and wrong within a month of real use. What organisers
   actually need is a deposit deadline, a per-person cost split, and a rooming
   list. Payments should be the last thing added, not the first.

6. **Real verification.** `phoneVerified` and `idVerified` are booleans in the
   seed with no flow behind them. For a product where strangers get in a boat
   together before dawn, phone verification should be table stakes and the badge
   should mean something.

7. **A "who else is going" signal before you commit.** The roster is on the detail
   page, but the decision people actually make is "is anyone I trust going?" —
   surfacing vouched-by-you attendees on the card itself would convert better than
   any amount of copy.

**Engineering debt worth paying early:** there are no tests. The RSVP rules —
floor, capacity, waitlist ordering, promotion — are the correctness-critical part
of this app and they should have unit tests against a test database before they
get any more complicated. The capacity check runs inside a transaction, but the
seed and the actions both encode skill ordering, and that duplication will bite.
