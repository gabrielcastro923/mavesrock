# The data model, in plain English

Nine tables. The shape of them is an argument about what this product is, so
this walks through *why* each one exists, not just what columns it has. The
authoritative version is [`prisma/schema.prisma`](./prisma/schema.prisma).

```
Sport ──< Crew ──< Membership >── User
             │                      │
             └──< Session >─────────┘  (host)
                     │
                     └──< RSVP >── User

Vouch: User ──> User, tagged with a Sport
```

---

## The one that matters: `Session`

**A session is a specific activity, at a specific place, on a specific date,
with a named host, a capacity and a skill floor.** Everything else in this
schema exists to make sessions findable and trustworthy.

If you remember one thing about this model: there is no table for "post",
"update", "story" or "activity". You cannot broadcast on Maverock. You can only
propose a concrete plan that people can commit to or not.

| Field | Why it exists |
| --- | --- |
| `title` | Written the way a person writes in a group chat. "Early dive at Blue Heron, slack tide 6:40am." |
| `startsAt`, `durationMins` | Stored UTC, always *displayed* in `America/New_York` — see the note on time below. |
| `meetingPointName`, `meetingPointNotes`, `lat`, `lng` | The place people park, not the name of the reef. Coordinates drive a keyless OpenStreetMap pin. |
| `capacity` | A hard number. Going over it puts you on the waitlist; it does not just warn you. |
| `minSkillLevel` | The skill **floor** — you clear it at or above. The single most load-bearing field in the app. |
| `costCents`, `costNotes` | There are no payments here. This is "boat split, cash on the dock", written down so nobody is surprised at the ramp. |
| `gearRequired` | Free text, because "float and flag mandatory" is not something a checkbox captures. |
| `status` | `open` / `full` / `cancelled` / `completed`. `full` is derived from capacity but stored, so the feed can filter without counting RSVPs. |
| `isTrip`, `tripEndsAt` | See "Trips" below. |

`hostId` points at a `User`, and the host is always going by definition — a
matching `RSVP` row is created with the session.

## Trips are not a separate thing

A trip is a `Session` with `isTrip = true` and a `tripEndsAt` date. That is the
whole difference.

This is deliberate. A trip and a session are the same object socially — somebody
puts a plan on the board and other people commit to it — and the moment they
become different tables you end up writing every feature twice. What changes is
presentation, not structure: trips sort into their own tab, show a day count, and
get an inverted card treatment where the canopy colour becomes the ground.

## `User`

Deliberately thin. There is no follower count, no post count and no karma,
because there is no feed to rank.

`phoneVerified` and `idVerified` are the trust surface — for a product where
strangers meet at a boat ramp before dawn, "this person's phone number is real"
is worth more than a bio. In this MVP they are seeded booleans with no
verification flow behind them.

Note what is *not* here: **skill level**. A user does not have a skill level.

## `Sport` and `Crew`

A **Sport** is the activity itself — spearfishing, kitesurfing, trail running.
Its `category` (`water` / `air` / `land` / `snow`) is not decoration: it drives
the canopy colour used for that sport everywhere in the interface, so the feed is
readable as colour before it is readable as text.

A **Crew** is *one sport in one metro* — "Miami Kitesurfing", "Keys
Spearfishing". Unique on `(sportId, metro)`. Sessions are posted into a crew
rather than into a sport, so that the people who see a 4am Islamorada departure
are the people who would actually drive to Islamorada.

`memberCount` is denormalised onto the crew because it is read on every card and
changes rarely.

## `Membership` — where skill actually lives

**This is the table that makes the product different from its competitors.**

A `Membership` joins a user to a crew and carries `skillLevel`,
`certifications` and `yearsExperience`. Because skill lives here rather than on
`User`, the same person is `EXPERT` at spearfishing and `BEGINNER` on a mountain
bike, and both facts are true at once.

Every competitor in this category is single-sport, so they can afford to put a
skill level on the user. The whole insight here is that these people do not do
one sport — the same person spearfishes, kites, skis and hikes — and the moment
skill is per-user instead of per-sport, cross-sport identity becomes impossible
to represent. Everything downstream depends on this: the profile that shows all
your crews with a badge in each, the "also in this crew" module, the skill floor
check that asks about *this* sport.

`SkillLevel` is an ordered enum:

```
CURIOUS < BEGINNER < INTERMEDIATE < ADVANCED < EXPERT
```

The ordering is the point. A session's `minSkillLevel` is a floor and you clear
it at or above, so the comparison is an index comparison, not equality.

Someone with no membership in a crew counts as `CURIOUS` — no level is the same
as being new, not the same as being bad. That keeps beginner-friendly sessions in
neighbouring crews one tap away; joining one joins the crew, at `CURIOUS`.

## `RSVP`

One person's answer to one session. Unique on `(sessionId, userId)`.

`status` is `going` / `waitlist` / `cancelled`. **Waitlist order is `createdAt`
order** — there is no explicit position column, because a stored position is
something that can drift out of sync with reality, and arrival time cannot.

`checkedIn` is set by the host after the fact, and it is what gates vouching. It
is the difference between "said they would come" and "was actually there", which
is the only difference that matters for trust.

`promoted` is a small flag set when a cancellation pulls this person off the
waitlist, so their dashboard can tell them. It is cleared once they have seen it.
In a real build this would be a notification instead.

## `Vouch`

"I went with this person and they were solid." From one user to another, **tagged
with a sport**, unique on `(from, to, sport)`.

A vouch can only be created between two people who were both `checkedIn` to the
same past session — enforced in the server action, not just hidden in the UI.
That single constraint is the entire reason a vouch is worth reading: it cannot
be handed out to strangers, traded, or farmed.

It is per-sport for the same reason skill is: being a trusted dive buddy says
nothing about whether you can hold a line on a bike.

---

## Two things the model deliberately does not do

**No global skill level.** Discussed above, and worth restating because it is the
most tempting simplification in this schema and it would quietly destroy the
differentiator.

**No message table.** "Contact host" reveals an email address. Chat is out of
scope for the MVP, and adding the table early would have invited the product to
drift back toward being a social app.

## A note on time

`DateTime` columns are UTC, as always. But every session in this product is in
South Florida, and a meeting time that shifts with the viewer's machine clock is
worse than useless when the entire point is being at the ramp at 6:40. So all
formatting is pinned to `America/New_York` (`src/lib/format.ts`), and the post
form interprets what the host types as Miami wall-clock time. A multi-metro
version of this app would store an IANA timezone per crew and format against
that.
