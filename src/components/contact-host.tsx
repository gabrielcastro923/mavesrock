"use client";

import { useState } from "react";

/**
 * There is no chat in this MVP, on purpose. "Contact host" reveals the host's
 * email on a deliberate tap rather than printing it for scrapers to harvest.
 */
export function ContactHost({ email }: { email: string }) {
  const [shown, setShown] = useState(false);

  if (!shown) {
    return (
      <button
        type="button"
        onClick={() => setShown(true)}
        className="label mt-3 w-full rounded-chip px-3 py-2.5 text-paper/70 ring-1 ring-inset ring-ink-line transition-colors duration-150 hover:text-paper hover:ring-paper/25"
      >
        Contact host
      </button>
    );
  }

  return (
    <a
      href={`mailto:${email}`}
      className="mt-3 block truncate rounded-chip bg-ink px-3 py-2.5 text-center text-[13.5px] ring-1 ring-inset ring-ink-line transition-colors duration-150 hover:ring-paper/25"
    >
      {email}
    </a>
  );
}
