"use client";

import { useActionState, useState } from "react";
import { createSession, type SessionFormState } from "@/server/actions/sessions";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { categoryHex } from "@/lib/sports";
import { SKILL_BLURB, SKILL_LABEL, SKILL_ORDER } from "@/lib/skill";

type CrewOption = {
  id: string;
  sportName: string;
  sportIcon: string;
  metro: string;
  category: string;
  yourLevel: string;
};

/**
 * Six required fields, everything else collapsed. The target is a session posted
 * from a phone in under a minute — a host who has to think about lat/lng before
 * they can post simply does not post.
 */
export function PostSessionForm({
  crews,
  defaultStart,
}: {
  crews: CrewOption[];
  defaultStart: string;
}) {
  const [state, formAction, pending] = useActionState<SessionFormState, FormData>(
    createSession,
    undefined,
  );
  const [crewId, setCrewId] = useState(crews[0]?.id ?? "");
  const [skill, setSkill] = useState(SKILL_ORDER[2]);
  const [showDetails, setShowDetails] = useState(false);
  const [isTrip, setIsTrip] = useState(false);

  const crew = crews.find((c) => c.id === crewId);
  const hex = crew ? categoryHex(crew.category) : "var(--color-water)";

  return (
    <form action={formAction} className="space-y-5">
      {/* crew */}
      <Field label="Crew" required error={state?.field === "crewId" ? state.error : undefined}>
        <Select name="crewId" value={crewId} onChange={(e) => setCrewId(e.target.value)} required>
          {crews.map((c) => (
            <option key={c.id} value={c.id}>
              {c.sportIcon} {c.sportName} — {c.metro} (you: {c.yourLevel.toLowerCase()})
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Title"
        required
        hint="Write it like you would in the group chat. &ldquo;Early dive at Blue Heron, slack tide 6:40am.&rdquo;"
        error={state?.field === "title" ? state.error : undefined}
      >
        <Input name="title" required maxLength={120} placeholder="Early dive at Blue Heron, slack tide 6:40am" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Starts" required error={state?.field === "startsAt" ? state.error : undefined}>
          <Input name="startsAt" type="datetime-local" required defaultValue={defaultStart} />
        </Field>
        <Field label="Capacity" required error={state?.field === "capacity" ? state.error : undefined}>
          <Input name="capacity" type="number" min={1} max={60} defaultValue={6} required className="num" />
        </Field>
      </div>

      <Field
        label="Meeting point"
        required
        hint="The place people actually park, not the name of the reef."
        error={state?.field === "meetingPointName" ? state.error : undefined}
      >
        <Input name="meetingPointName" required placeholder="Phil Foster Park, east picnic tables" />
      </Field>

      {/* skill floor — the one required field that needs explaining */}
      <fieldset>
        <legend className="label mb-2 block text-paper/60">
          Skill floor <span style={{ color: "var(--color-air)" }}>*</span>
        </legend>
        <input type="hidden" name="minSkillLevel" value={skill} />
        <div className="rail flex gap-1.5 overflow-x-auto pb-1">
          {SKILL_ORDER.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={skill === l}
              onClick={() => setSkill(l)}
              className="label shrink-0 rounded-chip px-3 py-2.5 transition-colors duration-150"
              style={
                skill === l
                  ? { background: hex, color: "#fff" }
                  : { color: "rgba(232,234,230,0.6)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
              }
            >
              {SKILL_LABEL[l]}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[13px] text-paper/50">
          {SKILL_BLURB[skill]} Anyone at this level or above can join.
        </p>
      </fieldset>

      {/* everything optional */}
      <div className="border-t border-ink-line pt-5">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="label flex w-full items-center justify-between text-paper/60 transition-colors duration-150 hover:text-paper"
          aria-expanded={showDetails}
        >
          Add details
          <span className="text-paper/40">{showDetails ? "Hide" : "Optional"}</span>
        </button>

        {showDetails ? (
          <div className="mt-5 space-y-5">
            <Field label="The plan" hint="Conditions, timings, what happens if it blows out.">
              <Textarea name="description" rows={5} placeholder="Slack is at 6:40 so we get in a bit before it…" />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Duration (minutes)">
                <Input name="durationMins" type="number" min={15} max={1440} defaultValue={120} className="num" />
              </Field>
              <Field label="Cost per person ($)" hint="Leave at 0 for free.">
                <Input name="costDollars" type="number" min={0} step="1" defaultValue={0} className="num" />
              </Field>
            </div>

            <Field label="What the cost covers">
              <Input name="costNotes" placeholder="Boat split, fuel, park entry" />
            </Field>

            <Field label="Meeting point notes">
              <Textarea name="meetingPointNotes" rows={2} placeholder="Park in the north lot, $6, exact change" />
            </Field>

            <Field label="Gear required">
              <Textarea name="gearRequired" rows={2} placeholder="Float and flag mandatory. Own gun, own computer." />
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Pin latitude" hint="Optional. Defaults to Biscayne Bay.">
                <Input name="lat" type="number" step="any" placeholder="26.7836" className="num" />
              </Field>
              <Field label="Pin longitude">
                <Input name="lng" type="number" step="any" placeholder="-80.0436" className="num" />
              </Field>
            </div>

            <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isTrip"
                  checked={isTrip}
                  onChange={(e) => setIsTrip(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-air)]"
                />
                <span className="text-[14.5px] font-medium">This is a multi-day trip</span>
              </label>
              <p className="mt-2 text-[13px] text-paper/50">
                Same object, different presentation: trips get their own tab and a day count.
                No deposits or payments — that is between you and whoever comes.
              </p>
              {isTrip ? (
                <div className="mt-4">
                  <Field label="Trip ends" required error={state?.field === "tripEndsAt" ? state.error : undefined}>
                    <Input name="tripEndsAt" type="datetime-local" required={isTrip} />
                  </Field>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {state?.error && !state.field ? (
        <p className="text-[13.5px]" style={{ color: "var(--color-air)" }}>
          {state.error}
        </p>
      ) : null}

      <div className="flex items-center gap-3 border-t border-ink-line pt-5">
        <p className="text-[13px] text-paper/45">You are automatically going.</p>
        <Button type="submit" disabled={pending || !crews.length} className="ml-auto">
          {pending ? "Posting…" : "Post it"}
        </Button>
      </div>
    </form>
  );
}
