import type { SkillLevel } from "@/generated/prisma";

/** Ordered low -> high. Index is the comparison value. */
export const SKILL_ORDER: SkillLevel[] = [
  "CURIOUS",
  "BEGINNER",
  "INTERMEDIATE",
  "ADVANCED",
  "EXPERT",
];

export const SKILL_LABEL: Record<SkillLevel, string> = {
  CURIOUS: "Curious",
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

/** What each level actually means, shown when someone picks their level. */
export const SKILL_BLURB: Record<SkillLevel, string> = {
  CURIOUS: "Never done it. Coming to watch and learn.",
  BEGINNER: "Trained, still building hours. Want people around.",
  INTERMEDIATE: "Independent in normal conditions.",
  ADVANCED: "Comfortable in bad conditions. Can help someone else out of one.",
  EXPERT: "Instructor-level or long-time practitioner.",
};

export function skillRank(level: SkillLevel): number {
  return SKILL_ORDER.indexOf(level);
}

/** A session's minSkillLevel is a floor: you clear it at or above. */
export function meetsFloor(userLevel: SkillLevel | null | undefined, floor: SkillLevel): boolean {
  if (!userLevel) return false;
  return skillRank(userLevel) >= skillRank(floor);
}

/**
 * Someone who is not in the crew has no level in that sport, which is not the
 * same as being bad at it — it is the same as being new. Treat them as CURIOUS
 * so a beginner-friendly session in a neighbouring crew is joinable in one tap,
 * while anything with a real floor still holds them out.
 */
export const DEFAULT_LEVEL: SkillLevel = "CURIOUS";

export function effectiveLevel(level: SkillLevel | null | undefined): SkillLevel {
  return level ?? DEFAULT_LEVEL;
}
