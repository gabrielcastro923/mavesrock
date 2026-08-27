# Maverock — design plan

Written before any component code. Section 3 of the brief is the bar; the last
part of this file is the self-audit against the banned list.

---

## 1. The concept

**Canopy over instrument.**

Two material references, both taken from the actual gear these sports use:

- **Instrument face** — a dive computer at 30m, an altimeter on a wrist mount.
  Dark, matte, unlit except where it needs to be read. Data-dense. Numerals are
  the loudest thing on the panel because depth, time and capacity are what keep
  you alive. This is the *ground*.
- **Canopy nylon** — a ram-air parachute against sky. Loud, saturated, panelled
  in flat blocks of colour that read from a mile away. This is the *signal*.

So: a dark, quiet, tightly-set instrument panel, interrupted by flat blocks of
canopy colour that always *mean* something. Colour is never decoration here —
it is the sport taxonomy. If a thing is magenta, it is in the air. If it is
cyan, it is in the water. A user learns the code in about four seconds of
scrolling the feed and then reads the whole app by colour.

The layout logic follows from the instrument reference: **flush-left, gridded,
tight leading, data lock-ups.** Numbers and labels sit in fixed slots the way
they do on a panel — capacity, skill floor, time and cost occupy the same
position on every session card, so a stack of cards scans like a row of gauges
rather than like a stack of blog posts. No centred columns anywhere except the
hero wordmark itself.

## 2. Palette — 6 values

Two grounds, four canopy colours. That is the whole system; everything else is
an opacity of one of these.

| Token | Hex | Role |
| --- | --- | --- |
| `--ink` | `#12161C` | Deep slate. Hero, nav, all dark sections, card grounds. Blue-black, never warm. |
| `--paper` | `#E8EAE6` | Cool paper. Light sections. Explicitly a *cool* gray-green — it must never read cream. |
| `--water` | `#00A5C4` | Canopy cyan. Scuba, freedive, spearfishing, surf, sail, kite-adjacent water. |
| `--air` | `#F04E98` | Canopy magenta. Skydive/air + the single primary CTA colour. |
| `--land` | `#F2A900` | Canopy amber. MTB, trail, climb. |
| `--snow` | `#DCE6EE` | Canopy pale ice. Ski/snowboard, snow trips. |

Supporting values are derived, not invented: `--ink-raise` (`#1A1F27`) for a
card lifted off the ink ground, `--ink-line` (`#2A313C`) for hairlines on dark,
`--paper-line` (`#C9CEC7`) on light. Text on ink is `#E8EAE6` at full and 62%
opacity for secondary — **not** a gray token, so everything stays in the same
cool family.

Magenta is reserved. It is the CTA and the air category, nothing else. If
magenta appears on a screen, it is either "do this now" or "this happens in the
sky."

## 3. Type — 2 faces

**Display — Archivo (variable, `wdth` 62–125, `wght` to 900).**
Used at `wdth ~118`, `wght 800–900`, uppercase, tracking `-0.03em` to `-0.05em`.
Chosen because the brief needs a face that survives being knocked out of moving
video: wide letterforms have big counters, and big counters show more footage.
Archivo's width axis lets the hero word be pushed genuinely *wide* rather than
just big, so MAVEROCK spans the viewport as a band rather than a line. Not
Bebas, not Anton — both are condensed, which is the opposite of what a video
knockout wants, and both are the default "adventure brand" pick.

**Body — IBM Plex Sans.**
Neutral, slightly technical, and — the reason it wins over Inter — its numerals
are excellent and it ships true tabular figures. This app is a wall of times,
depths, capacities and dollar amounts. Every number in the UI is set in
`tabular-nums` so columns of session times line up down a card stack like a
readout. Plex's mild engineering accent is on-concept for the instrument half.

**Scale** (mobile → desktop, clamped):

| Step | Size | Use |
| --- | --- | --- |
| Hero | SVG-driven, ~88vw | The knockout wordmark only |
| D1 | 40 → 76px | Section heads, uppercase Archivo 900 |
| D2 | 26 → 40px | Sub-heads, card titles on detail pages |
| L1 | 17 → 19px | Lead paragraphs / manifesto body |
| B | 15 → 16px | Body |
| S | 13px | Card meta, secondary |
| XS | 11px, `0.14em` tracking, uppercase | Labels, badges, gauge captions |

Two faces, no third. Data uses Plex with `tabular-nums`, not a separate mono.

## 4. Layout

- **Mobile-first, one thumb.** Persistent bottom nav (Sessions / Crews / Post /
  Me) with a magenta Post affordance; desktop promotes to a top bar. Content
  max-width `1240px`, flush left inside it.
- **Session card as gauge.** Full-bleed on mobile, 2-up at `md`, 3-up at `xl`.
  Left edge carries a 3px canopy bar in the sport's category colour — that bar
  *is* the taxonomy. Fixed slots: time block top-left, spots-left counter
  top-right in tabular figures, title, then a meta rail of meeting point / skill
  floor / cost. Trips get an inverted treatment (canopy colour as the card
  ground, ink as the text) plus a day count, so a trip is unmistakable in a
  chronological list without needing a badge to explain itself.
- **Radius discipline.** 4px on interactive chips and cards, 0 on structural
  panels. No `rounded-2xl`, no soft shadow. Elevation is done with a lighter
  ink surface and a 1px `--ink-line`, the way a panel is inset — not with blur.
- **Density.** Comfortable on mobile, genuinely dense on desktop. The feed
  should feel closer to a dive log than to a marketing page.

## 5. Signature element

**The hero knockout, and its one scroll transition.**

Full-viewport footage, an ink plate painted over it with `MAVEROCK` cut out via
an SVG `<mask>`, so the sky plays *through* the letterforms. On scroll, one
continuous scroll-driven transition: the ink plate goes to fully opaque, the
knocked-out word scales down and translates up into the fixed nav slot, and
arrives as the logotype. Driven by scroll position via `useScroll`, not a timer.
`viewBox` and `font-size` are computed from measured viewport width so the word
holds ~88% of the width at 380px and at 2560px alike.

That is the only orchestrated motion in the build. Everywhere else: 140ms
state transitions on hover/press/filter, and nothing that moves on its own.
`prefers-reduced-motion` collapses the hero to its final state immediately and
swaps the video for the poster.

Second-order signature, mid-page: the **live sport picker** sitting directly
under the hero, running against the seeded database — tapping chips changes a
real count of real upcoming sessions. It is the product running in the hero
slot instead of a screenshot of the product.

---

## 6. Self-audit against the banned list

Read back against section 3 before writing a line of component code.

| Banned | Status |
| --- | --- |
| Cream `#F4F1EA` + serif display + terracotta `#D97757` | Avoided. Light ground is `#E8EAE6`, a cool gray-green; both faces are sans; no clay/terracotta anywhere. |
| Near-black + one acid accent | Avoided. Ground is blue-black `#12161C` and there are **four** accents functioning as a taxonomy, not one decorative pop colour. |
| Broadsheet: hairline rules, dense columns, zero radius, `01 / 02 / 03` | Avoided. No numbered section markers, no newspaper columns. Radius is 4px on interactive elements, not a global 0. |
| Gradient mesh / glassmorphism / floating 3D | None. |
| Lucide icons as decoration | No icon library at all. Sports use their emoji from the `Sport` table; structural marks are hand-authored inline SVG. |
| `text-gray-600` on white `rounded-2xl shadow-lg` | No gray scale, no white cards, no soft shadows. Secondary text is paper-at-62%. |
| Centred hero, eyebrow tag, two stacked CTAs | Hero is a full-bleed video knockout with **one** CTA. No eyebrow. |
| "Where X meets Y" headline | Banned in copy review; the manifesto is written from the founder's scuba line. |

### What I changed after reading it back

Three things in the first draft of this plan were what I'd produce for a
generic "community app," so they're changed:

1. **Body face was Inter.** That's the reflexive pick and it wastes the one
   thing this app's content actually needs. Changed to IBM Plex Sans and made
   `tabular-nums` a global rule for every number in the UI — the content is
   times, depths and capacities, so the numerals should have been the deciding
   factor from the start.
2. **Category colour was going to be a small dot or a badge tint** — decorative,
   which is exactly what the brief bans. Changed so the canopy colour is
   structural: a 3px edge bar on every card, the filter chip fill, the crew
   badge ground, and a full colour-ground inversion for trips. The feed is now
   readable as colour before it's readable as text, which is the actual claim
   the palette is making.
3. **Cards were going to be a uniform rounded panel grid** — the default
   community-app shape. Changed to the fixed-slot gauge lock-up with data in
   consistent positions, so a card stack scans like an instrument row. That's
   the difference between "sessions rendered as content" and "sessions rendered
   as a manifest," and this product is a manifest.
