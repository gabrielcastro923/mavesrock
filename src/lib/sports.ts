/**
 * Sport categories map to canopy colours. This is a taxonomy, not decoration:
 * every crew badge, card edge and filter chip pulls its colour from here, so the
 * feed is readable as colour before it is readable as text.
 */
export type Category = "water" | "air" | "land" | "snow";

export const CATEGORY_HEX: Record<Category, string> = {
  water: "#00A5C4",
  air: "#F04E98",
  land: "#F2A900",
  snow: "#DCE6EE",
};

export const CATEGORY_LABEL: Record<Category, string> = {
  water: "Water",
  air: "Air",
  land: "Land",
  snow: "Snow",
};

export const CATEGORIES = ["water", "air", "land", "snow"] as const;

export function categoryHex(category: string): string {
  return CATEGORY_HEX[(category as Category)] ?? CATEGORY_HEX.water;
}

/**
 * Canopy colours are bright; amber and ice need ink text on them, cyan and
 * magenta need paper. Hardcoded rather than computed so it is auditable.
 */
export function categoryTextOn(category: string): string {
  return category === "land" || category === "snow" ? "#12161C" : "#FFFFFF";
}
