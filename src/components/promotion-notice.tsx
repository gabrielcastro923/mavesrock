"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { acknowledgePromotion } from "@/server/actions/rsvp";

/**
 * The waitlist payoff. When somebody drops out, the next person moves up
 * automatically — and finds out here, rather than by refreshing the session page
 * hopefully. Dismissing clears the flag.
 */
export function PromotionNotice({
  rsvpId,
  sessionId,
  title,
}: {
  rsvpId: string;
  sessionId: string;
  title: string;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <div
      className="flex flex-wrap items-center gap-3 rounded-chip p-4"
      style={{ background: "var(--color-air)", color: "#fff" }}
    >
      <div className="min-w-0 flex-1">
        <p className="label opacity-80">A seat opened up</p>
        <p className="mt-1.5 text-[15px] font-semibold">
          You came off the waitlist for{" "}
          <Link href={`/sessions/${sessionId}`} className="underline underline-offset-2">
            {title}
          </Link>
          . You are going.
        </p>
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const fd = new FormData();
            fd.set("rsvpId", rsvpId);
            await acknowledgePromotion(fd);
            router.refresh();
          })
        }
        className="label shrink-0 rounded-chip px-3 py-2 transition-colors duration-150"
        style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.5)" }}
      >
        Got it
      </button>
    </div>
  );
}
