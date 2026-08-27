/**
 * Single source of truth for the brand. Never hardcode the name in a component —
 * import BRAND and read from it, so a rename is one line.
 */
export const BRAND = {
  name: "Maverock",
  tagline: "Nobody goes alone.",
  logoSrc: "/logo.svg",
  metro: "Miami",
} as const;
