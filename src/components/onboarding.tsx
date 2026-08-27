"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { completeOnboarding } from "@/server/actions/crews";
import { Button, Select } from "@/components/ui";
import { categoryHex, categoryTextOn } from "@/lib/sports";
import { SKILL_BLURB, SKILL_LABEL, SKILL_ORDER } from "@/lib/skill";
import type { SkillLevel } from "@/generated/prisma";

type Crew = {
  id: string;
  slug: string;
  name: string;
  metro: string;
  memberCount: number;
  sportSlug: string;
  sportName: string;
  sportIcon: string;
  category: string;
  upcoming: number;
};

const STEPS = ["Metro", "Crews", "Level"] as const;

/**
 * Three steps, one screen each. The middle step is the important one: cross-sport
 * identity is the differentiator, so multi-select is the default posture and the
 * copy actively pushes for more than one.
 */
export function Onboarding({
  crews,
  metros,
  preselectedSports,
  defaultMetro,
}: {
  crews: Crew[];
  metros: string[];
  /** Sport slugs tapped on the landing page picker, carried through the URL. */
  preselectedSports: string[];
  defaultMetro: string;
}) {
  const [step, setStep] = useState(0);
  const [metro, setMetro] = useState(defaultMetro);
  const [picked, setPicked] = useState<string[]>(() =>
    crews.filter((c) => preselectedSports.includes(c.sportSlug)).map((c) => c.id),
  );
  const [levels, setLevels] = useState<Record<string, SkillLevel>>({});
  const reduced = useReducedMotion();

  const pickedCrews = useMemo(() => crews.filter((c) => picked.includes(c.id)), [crews, picked]);

  // Crews in the chosen metro first — but never hide the others, because the
  // Keys and Palm Beach crews are exactly where the good water is.
  const sorted = useMemo(() => {
    return [...crews].sort((a, b) => {
      const am = a.metro === metro ? 0 : 1;
      const bm = b.metro === metro ? 0 : 1;
      return am - bm || a.sportName.localeCompare(b.sportName);
    });
  }, [crews, metro]);

  const toggle = (id: string) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));

  const canAdvance = step === 0 ? Boolean(metro) : step === 1 ? picked.length > 0 : true;

  const transition = reduced ? { duration: 0 } : { duration: 0.16, ease: "easeOut" as const };

  return (
    <form
      action={(formData) => {
        // Only the last step commits. Enter inside the metro select, or any
        // stray submit from an earlier step, must not half-finish onboarding.
        if (step !== STEPS.length - 1) return;
        return completeOnboarding(formData);
      }}
    >
      <input type="hidden" name="metro" value={metro} />
      {picked.map((id) => (
        <input key={id} type="hidden" name="crewId" value={id} />
      ))}
      {pickedCrews.map((c) => (
        <input key={c.id} type="hidden" name={`skill_${c.id}`} value={levels[c.id] ?? "BEGINNER"} />
      ))}

      {/* progress */}
      <ol className="mb-8 flex items-center gap-2">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2">
            <span
              className="label flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={
                i <= step
                  ? { background: "var(--color-air)", color: "#fff" }
                  : { color: "rgba(232,234,230,0.4)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
              }
            >
              {i + 1}
            </span>
            <span className="label hidden sm:block" style={{ color: i <= step ? "var(--color-paper)" : "rgba(232,234,230,0.4)" }}>
              {s}
            </span>
            {i < STEPS.length - 1 ? (
              <span className="h-px flex-1" style={{ background: i < step ? "var(--color-air)" : "var(--color-ink-line)" }} />
            ) : null}
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div key="metro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}>
            <h2 className="display text-[30px] sm:text-[40px]">Where do you launch from?</h2>
            <p className="mt-3 max-w-[50ch] text-[15px] text-paper/60">
              This sets what shows up first, not what you can see. Half the good
              days in South Florida involve driving an hour, and the app assumes it.
            </p>
            <div className="mt-6 max-w-[320px]">
              <Select value={metro} onChange={(e) => setMetro(e.target.value)} aria-label="Home metro">
                {metros.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>
          </motion.div>
        ) : null}

        {step === 1 ? (
          <motion.div key="crews" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}>
            <h2 className="display text-[30px] sm:text-[40px]">Pick your crews</h2>
            <p className="mt-3 max-w-[54ch] text-[15px] text-paper/60">
              Pick every one you actually do. Nobody here does a single sport, and the
              overlap is the point — the people you dive with are the people who ride.
            </p>

            <div className="mt-6 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {sorted.map((c) => {
                const on = picked.includes(c.id);
                const hex = categoryHex(c.category);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(c.id)}
                    className="rounded-chip px-3.5 py-3.5 text-left transition-[background-color,box-shadow] duration-150"
                    style={
                      on
                        ? { background: hex, color: categoryTextOn(c.category) }
                        : { background: "var(--color-ink-raise)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
                    }
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="label" style={{ opacity: on ? 0.75 : 0.5 }}>
                        <span aria-hidden="true">{c.sportIcon}</span> {c.metro}
                      </span>
                      {on ? (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                          <path d="M3 7.4 5.8 10 11 4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                    </span>
                    <span className="mt-2 block text-[15px] font-semibold">{c.sportName}</span>
                    <span className="mt-1 block text-[12.5px]" style={{ opacity: on ? 0.75 : 0.45 }}>
                      <span className="num">{c.memberCount}</span> members ·{" "}
                      <span className="num">{c.upcoming}</span> upcoming
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ) : null}

        {step === 2 ? (
          <motion.div key="levels" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition}>
            <h2 className="display text-[30px] sm:text-[40px]">How good are you, honestly?</h2>
            <p className="mt-3 max-w-[54ch] text-[15px] text-paper/60">
              Per sport, because being an expert diver says nothing about your bike
              handling. This decides which sessions you can join, so under-selling
              yourself costs you days on the water.
            </p>

            <div className="mt-6 space-y-3">
              {pickedCrews.map((c) => {
                const hex = categoryHex(c.category);
                const current = levels[c.id] ?? "BEGINNER";
                return (
                  <div
                    key={c.id}
                    className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line"
                    style={{ borderLeft: `3px solid ${hex}` }}
                  >
                    <p className="text-[15px] font-semibold">
                      <span aria-hidden="true">{c.sportIcon}</span> {c.sportName}
                      <span className="ml-2 text-[13px] font-normal text-paper/45">{c.metro}</span>
                    </p>
                    <div className="rail mt-3 flex gap-1.5 overflow-x-auto pb-1">
                      {SKILL_ORDER.map((l) => (
                        <button
                          key={l}
                          type="button"
                          aria-pressed={current === l}
                          onClick={() => setLevels((prev) => ({ ...prev, [c.id]: l }))}
                          className="label shrink-0 rounded-chip px-2.5 py-2 transition-colors duration-150"
                          style={
                            current === l
                              ? { background: hex, color: categoryTextOn(c.category) }
                              : { color: "rgba(232,234,230,0.6)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
                          }
                        >
                          {SKILL_LABEL[l]}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2.5 text-[13px] text-paper/50">{SKILL_BLURB[current]}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-8 flex items-center gap-3 border-t border-ink-line pt-6">
        {step > 0 ? (
          <Button type="button" tone="quiet" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        ) : null}

        <span className="text-[13px] text-paper/45">
          {step === 1 && picked.length > 0 ? (
            <>
              <span className="num">{picked.length}</span> selected
            </>
          ) : null}
        </span>

        <div className="ml-auto">
          {step < STEPS.length - 1 ? (
            <Button key="advance" type="button" disabled={!canAdvance} onClick={() => setStep((s) => s + 1)}>
              Continue
            </Button>
          ) : (
            <Button key="commit" type="submit">
              Done — take me to the sessions
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
