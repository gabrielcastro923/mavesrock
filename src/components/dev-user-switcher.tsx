"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { switchUser } from "@/server/actions/auth";

/**
 * Development affordance: jump between seeded accounts to compare the host view
 * and the attendee view of the same session without signing in and out. The
 * server action refuses to run in production, and the roster is only queried
 * outside production, so this renders as nothing in a real deployment.
 */
export function DevUserSwitcher({
  users,
  currentId,
}: {
  users: { id: string; name: string; email: string }[];
  currentId: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();

  if (!users.length) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="label rounded-chip px-2 py-1.5 transition-colors duration-150"
        style={{
          color: "var(--color-land)",
          boxShadow: "inset 0 0 0 1px rgba(242,169,0,0.35)",
        }}
        title="Development only: switch seeded user"
      >
        Dev
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 cursor-default"
            aria-label="Close"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-50 mt-2 max-h-[70vh] w-[280px] overflow-y-auto rounded-chip bg-ink-raise p-1.5 ring-1 ring-ink-line">
            <p className="label px-2 py-2 text-paper/45">Switch seeded user</p>
            {users.map((u) => (
              <button
                key={u.id}
                type="button"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const fd = new FormData();
                    fd.set("userId", u.id);
                    await switchUser(fd);
                    setOpen(false);
                    router.refresh();
                  })
                }
                className="flex w-full flex-col rounded-chip px-2 py-2 text-left transition-colors duration-150 hover:bg-ink"
                style={{ color: u.id === currentId ? "var(--color-land)" : "var(--color-paper)" }}
              >
                <span className="text-[14px] font-medium">{u.name}</span>
                <span className="text-[11.5px] text-paper/40">{u.email}</span>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
