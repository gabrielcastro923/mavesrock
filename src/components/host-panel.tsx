"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/avatar";
import { SkillBadge } from "@/components/badges";
import { Button, Input } from "@/components/ui";
import { toggleCheckIn } from "@/server/actions/rsvp";
import { cancelSession, updateSession } from "@/server/actions/sessions";
import type { SkillLevel } from "@/generated/prisma";

type Attendee = {
  rsvpId: string;
  userId: string;
  name: string;
  avatarUrl: string;
  status: string;
  checkedIn: boolean;
  skillLevel: SkillLevel | null;
};

/**
 * What only the host sees: the roster with check-in toggles, capacity, and the
 * cancel control. Kept in one panel below the fold rather than scattered through
 * the page, so the host view and the attendee view read as the same page.
 */
export function HostPanel({
  sessionId,
  attendees,
  capacity,
  meetingPointNotes,
  cancelled,
  hasStarted,
}: {
  sessionId: string;
  attendees: Attendee[];
  capacity: number;
  meetingPointNotes: string;
  cancelled: boolean;
  hasStarted: boolean;
}) {
  const [pending, start] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();

  const going = attendees.filter((a) => a.status === "going");
  const waiting = attendees.filter((a) => a.status === "waitlist");

  const act = (fn: (fd: FormData) => Promise<unknown>, entries: Record<string, string>) =>
    start(async () => {
      const fd = new FormData();
      for (const [k, v] of Object.entries(entries)) fd.set(k, v);
      await fn(fd);
      router.refresh();
    });

  return (
    <section className="rounded-chip bg-ink-raise ring-1 ring-inset ring-ink-line" style={{ borderLeft: "3px solid var(--color-water)" }}>
      <header className="flex items-center justify-between gap-3 border-b border-ink-line px-4 py-3.5">
        <div>
          <p className="label" style={{ color: "var(--color-water)" }}>
            Host controls
          </p>
          <p className="mt-1 text-[13px] text-paper/50">Only you can see this panel.</p>
        </div>
        <span className="num text-[13px] text-paper/50">
          {going.length}/{capacity}
        </span>
      </header>

      {/* roster + check-in */}
      <div className="px-4 py-4">
        <p className="label mb-3 text-paper/45">
          {hasStarted ? "Who turned up" : "Going"}
        </p>
        <ul className="space-y-1">
          {going.map((a) => (
            <li key={a.rsvpId} className="flex items-center gap-3 rounded-chip px-2 py-2 hover:bg-ink">
              <Avatar name={a.name} src={a.avatarUrl} size={30} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium">{a.name}</span>
                {a.skillLevel ? (
                  <span className="mt-1 block">
                    <SkillBadge level={a.skillLevel} />
                  </span>
                ) : null}
              </span>
              <button
                type="button"
                disabled={pending}
                onClick={() => act(toggleCheckIn, { sessionId, rsvpId: a.rsvpId })}
                aria-pressed={a.checkedIn}
                className="label shrink-0 rounded-chip px-2.5 py-2 transition-colors duration-150"
                style={
                  a.checkedIn
                    ? { background: "var(--color-water)", color: "#fff" }
                    : { color: "rgba(232,234,230,0.6)", boxShadow: "inset 0 0 0 1px var(--color-ink-line)" }
                }
              >
                {a.checkedIn ? "Checked in" : "Check in"}
              </button>
            </li>
          ))}
          {going.length === 0 ? (
            <li className="px-2 py-3 text-[14px] text-paper/45">Nobody yet. It is early.</li>
          ) : null}
        </ul>

        {waiting.length ? (
          <>
            <p className="label mt-5 mb-3 text-paper/45">
              Waitlist, in order
            </p>
            <ul className="space-y-1">
              {waiting.map((a, i) => (
                <li key={a.rsvpId} className="flex items-center gap-3 px-2 py-2">
                  <span className="num w-4 shrink-0 text-[13px] text-paper/35">{i + 1}</span>
                  <Avatar name={a.name} src={a.avatarUrl} size={26} />
                  <span className="min-w-0 flex-1 truncate text-[14px] text-paper/75">{a.name}</span>
                  {a.skillLevel ? <SkillBadge level={a.skillLevel} /> : null}
                </li>
              ))}
            </ul>
            <p className="mt-2.5 px-2 text-[12.5px] text-paper/40">
              Raise the capacity below and the top of this queue moves across automatically.
            </p>
          </>
        ) : null}
      </div>

      {/* small edit surface */}
      {!cancelled ? (
        <div className="border-t border-ink-line px-4 py-4">
          <form
            action={(fd) => {
              fd.set("sessionId", sessionId);
              act(updateSession, Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)])));
            }}
            className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-end"
          >
            <label className="block">
              <span className="label mb-2 block text-paper/55">Capacity</span>
              <Input name="capacity" type="number" min={1} max={60} defaultValue={capacity} className="num" />
            </label>
            <label className="block">
              <span className="label mb-2 block text-paper/55">Meeting point notes</span>
              <Input name="meetingPointNotes" defaultValue={meetingPointNotes} placeholder="Where exactly, and what to bring" />
            </label>
            <Button tone="quiet" type="submit" disabled={pending}>
              Save
            </Button>
          </form>
        </div>
      ) : null}

      {/* cancel */}
      {!cancelled && !hasStarted ? (
        <div className="border-t border-ink-line px-4 py-4">
          {confirming ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[14px] text-paper/70">
                Cancel this session? Everyone keeps their place on the roster so they can see what happened.
              </p>
              <div className="ml-auto flex gap-2">
                <Button tone="quiet" onClick={() => setConfirming(false)} disabled={pending}>
                  Keep it
                </Button>
                <Button tone="danger" disabled={pending} onClick={() => act(cancelSession, { sessionId })}>
                  {pending ? "…" : "Cancel session"}
                </Button>
              </div>
            </div>
          ) : (
            <Button tone="danger" onClick={() => setConfirming(true)}>
              Cancel this session
            </Button>
          )}
        </div>
      ) : null}
    </section>
  );
}
