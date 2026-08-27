"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, type AuthState } from "@/server/actions/auth";
import { Input, Button } from "@/components/ui";

/**
 * The entire sign-up. An email creates the account and drops the visitor into
 * onboarding with the sports they tapped on the picker above already selected —
 * the selection rides along in a hidden field rather than being retyped.
 */
export function EmailCapture({ compact = false }: { compact?: boolean }) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signIn, undefined);

  // The picker lives in a sibling component and writes the choice into the URL,
  // so read it from there rather than lifting state across the whole page.
  const sports = useSearchParams().get("sports") ?? "";

  return (
    <form action={formAction} className={compact ? "" : "rounded-chip bg-ink-raise p-5 ring-1 ring-inset ring-ink-line"}>
      <input type="hidden" name="sports" value={sports} />
      <label htmlFor="email-capture" className="label mb-2.5 block text-paper/55">
        Email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="email-capture"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="flex-1"
        />
        <Button type="submit" disabled={pending} className="sm:w-auto">
          {pending ? "One second…" : "Get in"}
        </Button>
      </div>
      {state?.error ? (
        <p className="mt-2.5 text-[13px]" style={{ color: "var(--color-air)" }}>
          {state.error}
        </p>
      ) : (
        <p className="mt-2.5 text-[12.5px] text-paper/40">
          Seeded demo? Try <span className="text-paper/60">anouk.visser@example.com</span>.
        </p>
      )}
    </form>
  );
}
