"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { vouchFor } from "@/server/actions/vouch";
import { Avatar } from "@/components/avatar";
import { Button, Input } from "@/components/ui";

type Candidate = { userId: string; name: string; avatarUrl: string; alreadyVouched: boolean };

/**
 * Closes the loop. After a session you were checked in to, the people you were
 * checked in *with* show up here — and only them. That constraint is what makes
 * a vouch mean something, so the UI states it rather than hiding it.
 */
export function VouchPrompt({
  sessionId,
  sessionTitle,
  sportName,
  accent,
  candidates,
}: {
  sessionId: string;
  sessionTitle: string;
  sportName: string;
  accent: string;
  candidates: Candidate[];
}) {
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  const remaining = candidates.filter((c) => !c.alreadyVouched);
  if (!candidates.length) return null;

  const submit = (toUserId: string) =>
    start(async () => {
      const fd = new FormData();
      fd.set("toUserId", toUserId);
      fd.set("sessionId", sessionId);
      fd.set("note", note);
      const r = await vouchFor(fd);
      setMessage(r.ok ? "Vouched." : (r.message ?? "That did not work."));
      if (r.ok) {
        setOpenFor(null);
        setNote("");
        router.refresh();
      }
    });

  return (
    <div className="rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line" style={{ borderLeft: `3px solid ${accent}` }}>
      <p className="label text-paper/45">You went on this</p>
      <p className="mt-1.5 text-[15px] font-semibold">{sessionTitle}</p>

      {remaining.length ? (
        <>
          <p className="mt-3 text-[13.5px] leading-relaxed text-paper/55">
            Vouch for anyone who was solid. It is per sport — this one counts toward
            their {sportName.toLowerCase()}.
          </p>
          <ul className="mt-3 space-y-1.5">
            {candidates.map((c) => (
              <li key={c.userId}>
                <div className="flex items-center gap-3 rounded-chip px-2 py-2">
                  <Avatar name={c.name} src={c.avatarUrl} size={30} />
                  <span className="min-w-0 flex-1 truncate text-[14px]">{c.name}</span>
                  {c.alreadyVouched ? (
                    <span className="label shrink-0 text-paper/35">Vouched</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpenFor(openFor === c.userId ? null : c.userId)}
                      className="label shrink-0 rounded-chip px-2.5 py-1.5 transition-colors duration-150"
                      style={{ color: accent, boxShadow: `inset 0 0 0 1px ${accent}59` }}
                    >
                      Vouch
                    </button>
                  )}
                </div>

                {openFor === c.userId ? (
                  <div className="mt-1.5 mb-2 rounded-chip bg-ink p-3 ring-1 ring-inset ring-ink-line">
                    <Input
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={280}
                      placeholder="What made them good to go with?"
                      autoFocus
                    />
                    <div className="mt-2 flex gap-2">
                      <Button tone="quiet" onClick={() => setOpenFor(null)} disabled={pending}>
                        Cancel
                      </Button>
                      <Button onClick={() => submit(c.userId)} disabled={pending} className="flex-1">
                        {pending ? "…" : `Vouch for ${c.name.split(" ")[0]}`}
                      </Button>
                    </div>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-3 text-[13.5px] text-paper/50">
          You have vouched for everyone you were checked in with here.
        </p>
      )}

      {message ? (
        <p className="mt-2.5 text-[13px]" style={{ color: message === "Vouched." ? "var(--color-water)" : "var(--color-air)" }}>
          {message}
        </p>
      ) : null}
    </div>
  );
}
