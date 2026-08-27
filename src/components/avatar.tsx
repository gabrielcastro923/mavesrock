"use client";

import { useState } from "react";

/**
 * Dicebear renders the seeded avatars, but this app gets used on a boat with one
 * bar of signal, so the initials are painted first and the image is layered over
 * them only once it has actually decoded. A slow or failed request degrades to
 * initials rather than flashing the browser's broken-image glyph.
 */
export function Avatar({
  name,
  src,
  size = 32,
  ring,
}: {
  name: string;
  src?: string | null;
  size?: number;
  /** Canopy colour for the surrounding ring, when the context has a sport. */
  ring?: string;
}) {
  const [state, setState] = useState<"pending" | "loaded" | "failed">("pending");

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink-raise"
      style={{
        width: size,
        height: size,
        boxShadow: ring ? `0 0 0 1.5px ${ring}` : "inset 0 0 0 1px var(--color-ink-line)",
      }}
      aria-hidden="true"
    >
      <span
        className="font-semibold text-paper/70 select-none"
        style={{ fontSize: Math.max(9, Math.round(size * 0.36)) }}
      >
        {initials}
      </span>

      {src && state !== "failed" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={size}
          height={size}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ opacity: state === "loaded" ? 1 : 0, transition: "opacity 150ms ease-out" }}
          onLoad={() => setState("loaded")}
          onError={() => setState("failed")}
          loading="lazy"
        />
      ) : null}
    </span>
  );
}
