"use client";

import { useActionState, useState } from "react";
import { updateProfile, type ProfileState } from "@/server/actions/profile";
import { Button, Input, Textarea } from "@/components/ui";

/** Inline editing on your own profile. Nothing to save on anyone else's. */
export function ProfileEditor({
  name,
  bio,
  homeMetro,
}: {
  name: string;
  bio: string;
  homeMetro: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfile, undefined);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="label rounded-chip px-3 py-2 text-paper/60 ring-1 ring-inset ring-ink-line transition-colors duration-150 hover:text-paper hover:ring-paper/25"
      >
        Edit profile
      </button>
    );
  }

  return (
    <form action={formAction} className="w-full rounded-chip bg-ink-raise p-4 ring-1 ring-inset ring-ink-line">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label mb-2 block text-paper/55">Name</span>
          <Input name="name" defaultValue={name} required maxLength={60} />
        </label>
        <label className="block">
          <span className="label mb-2 block text-paper/55">Home metro</span>
          <Input name="homeMetro" defaultValue={homeMetro} maxLength={60} />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="label mb-2 block text-paper/55">Bio</span>
        <Textarea name="bio" defaultValue={bio} rows={3} maxLength={400} placeholder="What you actually do, in one line." />
      </label>
      <div className="mt-4 flex items-center gap-2">
        {state?.saved ? (
          <span className="label" style={{ color: "var(--color-water)" }}>
            Saved
          </span>
        ) : null}
        {state?.error ? (
          <span className="text-[13px]" style={{ color: "var(--color-air)" }}>
            {state.error}
          </span>
        ) : null}
        <div className="ml-auto flex gap-2">
          <Button type="button" tone="quiet" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>
    </form>
  );
}
