"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { joinCrew, leaveCrew, setSkillLevel } from "@/server/actions/crews";
import { Button, Input } from "@/components/ui";
import { SKILL_BLURB, SKILL_LABEL, SKILL_ORDER } from "@/lib/skill";
import type { SkillLevel } from "@/generated/prisma";

/** Join / leave, and your own level in this crew, editable in place. */
export function CrewMembershipControls({
  crewId,
  accent,
  membership,
}: {
  crewId: string;
  accent: string;
  membership: { skillLevel: SkillLevel; certifications: string } | null;
}) {
  const [pending, start] = useTransition();
  const [level, setLevel] = useState<SkillLevel>(membership?.skillLevel ?? "BEGINNER");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const run = (fn: (fd: FormData) => Promise<unknown>, entries: Record<string, string>) =>
    start(async () => {
      setError(null);
      const fd = new FormData();
      for (const [k, v] of Object.entries(entries)) fd.set(k, v);
      try {
        await fn(fd);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "That did not work.");
      }
    });

  if (!membership) {
    return (
      <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
        <p className="label text-paper/50">Not in this crew</p>
        <p className="mt-1.5 text-[14px] text-paper/70">
          Join and its sessions land in your feed. You can set your level now or later.
        </p>
        <div className="rail mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {SKILL_ORDER.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className="label shrink-0 rounded-chip px-2.5 py-2 transition-colors duration-150"
              style={
                level === l
                  ? { background: accent, color: "#fff" }
                  : { color: "rgba(232,234,230,0.6)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
              }
            >
              {SKILL_LABEL[l]}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[13px] text-paper/50">{SKILL_BLURB[level]}</p>
        <Button className="mt-3 w-full" disabled={pending} onClick={() => run(joinCrew, { crewId, skillLevel: level })}>
          {pending ? "…" : "Join crew"}
        </Button>
        {error ? <Err text={error} /> : null}
      </div>
    );
  }

  return (
    <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line" style={{ borderLeft: `3px solid ${accent}` }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label text-paper/50">Your level here</p>
          <p className="mt-1.5 text-[17px] font-semibold">{SKILL_LABEL[membership.skillLevel]}</p>
          {membership.certifications ? (
            <p className="mt-1 text-[13px] text-paper/50">{membership.certifications}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="label shrink-0 text-paper/50 underline underline-offset-4 hover:text-paper"
        >
          {editing ? "Close" : "Change"}
        </button>
      </div>

      {editing ? (
        <div className="mt-4 border-t border-ink-line pt-4">
          <div className="rail flex gap-1.5 overflow-x-auto pb-1">
            {SKILL_ORDER.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
                className="label shrink-0 rounded-chip px-2.5 py-2 transition-colors duration-150"
                style={
                  level === l
                    ? { background: accent, color: "#fff" }
                    : { color: "rgba(232,234,230,0.6)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
                }
              >
                {SKILL_LABEL[l]}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[13px] text-paper/50">{SKILL_BLURB[level]}</p>

          <form
            action={(fd) => {
              run(setSkillLevel, {
                crewId,
                skillLevel: level,
                certifications: String(fd.get("certifications") ?? ""),
              });
              setEditing(false);
            }}
            className="mt-3 space-y-2"
          >
            <label className="block">
              <span className="label mb-2 block text-paper/55">Certifications</span>
              <Input name="certifications" defaultValue={membership.certifications} placeholder="PADI Rescue, Nitrox" />
            </label>
            <Button type="submit" tone="quiet" className="w-full" disabled={pending}>
              Save
            </Button>
          </form>

          <Button
            tone="danger"
            className="mt-2 w-full"
            disabled={pending}
            onClick={() => run(leaveCrew, { crewId })}
          >
            Leave crew
          </Button>
          {error ? <Err text={error} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function Err({ text }: { text: string }) {
  return (
    <p className="mt-2.5 text-[13px]" style={{ color: "var(--color-air)" }}>
      {text}
    </p>
  );
}
