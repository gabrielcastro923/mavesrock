"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { joinSession, leaveSession, type RsvpResult } from "@/server/actions/rsvp";
import { Button } from "@/components/ui";

export type RsvpView =
  | { kind: "going" }
  | { kind: "waitlist"; position: number }
  | { kind: "open"; spotsLeft: number }
  | { kind: "full" }
  | { kind: "blocked"; floorLabel: string; yourStanding: string; alternative: { id: string; title: string } | null }
  | { kind: "host" }
  | { kind: "cancelled" }
  | { kind: "past" };

/**
 * Every RSVP state the session can be in, in one control. The blocked state is
 * the one that matters most: it explains the floor without being condescending
 * and always offers a session in the same crew the person can actually join.
 */
export function RsvpButton({ sessionId, view }: { sessionId: string; view: RsvpView }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<RsvpResult | null>(null);
  const router = useRouter();

  const run = (action: (fd: FormData) => Promise<RsvpResult>) =>
    start(async () => {
      const fd = new FormData();
      fd.set("sessionId", sessionId);
      const r = await action(fd);
      setResult(r);
      router.refresh();
    });

  if (view.kind === "host") {
    return (
      <Panel tone="water">
        <p className="label text-paper/50">Your session</p>
        <p className="mt-1.5 text-[15px]">You are hosting this one.</p>
      </Panel>
    );
  }

  if (view.kind === "cancelled") {
    return (
      <Panel>
        <p className="label text-paper/50">Cancelled</p>
        <p className="mt-1.5 text-[15px] text-paper/70">The host called this off.</p>
      </Panel>
    );
  }

  if (view.kind === "past") {
    return (
      <Panel>
        <p className="label text-paper/50">Done</p>
        <p className="mt-1.5 text-[15px] text-paper/70">This one has already happened.</p>
      </Panel>
    );
  }

  if (view.kind === "blocked") {
    return (
      <Panel tone="land">
        <p className="label" style={{ color: "var(--color-land)" }}>
          Skill floor
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">
          This one is set to {view.floorLabel.toLowerCase()} and up, and{" "}
          {view.yourStanding}. That is the host telling you what the conditions
          need — not a judgement about you.
        </p>
        {view.alternative ? (
          <Link
            href={`/sessions/${view.alternative.id}`}
            className="mt-3 block rounded-chip bg-ink px-3 py-3 ring-1 ring-inset ring-ink-line transition-colors duration-150 hover:ring-paper/25"
          >
            <span className="label text-paper/45">Same crew, you clear this one</span>
            <span className="mt-1.5 block text-[14px] font-medium">{view.alternative.title}</span>
          </Link>
        ) : (
          <p className="mt-3 text-[13.5px] text-paper/50">
            Nothing else in this crew is open to you right now. Raise your level on
            the crew page once you have the hours, and it will be.
          </p>
        )}
      </Panel>
    );
  }

  if (view.kind === "going" || view.kind === "waitlist") {
    const going = view.kind === "going";
    return (
      <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
        <p className="label" style={{ color: going ? "var(--color-water)" : "var(--color-land)" }}>
          {going ? "You're in" : "On the waitlist"}
        </p>
        <p className="mt-1.5 text-[15px] text-paper/75">
          {going
            ? "Turn up on time and bring the gear list."
            : `Number ${view.position} in the queue. If somebody drops out you move up automatically and it shows on your dashboard.`}
        </p>
        <Button
          tone="danger"
          className="mt-3 w-full"
          disabled={pending}
          onClick={() => run(leaveSession)}
        >
          {pending ? "…" : going ? "Drop out" : "Leave the waitlist"}
        </Button>
        {result?.message ? <Note text={result.message} /> : null}
      </div>
    );
  }

  const full = view.kind === "full";
  return (
    <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
      <p className="label text-paper/50">{full ? "No seats left" : "Seats available"}</p>
      <p className="mt-1.5 text-[15px] text-paper/75">
        {full
          ? "You can still get on the waitlist — people drop out of these constantly."
          : `${view.kind === "open" ? view.spotsLeft : 0} ${view.kind === "open" && view.spotsLeft === 1 ? "spot" : "spots"} open right now.`}
      </p>
      <Button className="mt-3 w-full" disabled={pending} onClick={() => run(joinSession)}>
        {pending ? "…" : full ? "Join the waitlist" : "Join this session"}
      </Button>
      {result && !result.ok && result.message ? <Note text={result.message} /> : null}
      {result?.ok && result.status === "waitlist" ? <Note text="You are on the waitlist." /> : null}
    </div>
  );
}

function Panel({ children, tone }: { children: React.ReactNode; tone?: "water" | "land" }) {
  const accent = tone === "water" ? "var(--color-water)" : tone === "land" ? "var(--color-land)" : undefined;
  return (
    <div
      className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line"
      style={accent ? { borderLeft: `3px solid ${accent}` } : undefined}
    >
      {children}
    </div>
  );
}

function Note({ text }: { text: string }) {
  return (
    <p className="mt-2.5 text-[13px] leading-relaxed" style={{ color: "var(--color-land)" }}>
      {text}
    </p>
  );
}
