/**
 * Read-side RSVP helpers. Kept out of the "use server" action file, which may
 * only export async functions.
 */

export type RsvpLike = { status: string; createdAt: Date; userId: string };

/** 1-based place in the waitlist queue, or null if they aren't on it. */
export function waitlistPosition(rsvps: RsvpLike[], userId: string): number | null {
  const queue = rsvps
    .filter((r) => r.status === "waitlist")
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const idx = queue.findIndex((r) => r.userId === userId);
  return idx === -1 ? null : idx + 1;
}

export const goingCount = (rsvps: { status: string }[]) => rsvps.filter((r) => r.status === "going").length;
export const waitlistCount = (rsvps: { status: string }[]) => rsvps.filter((r) => r.status === "waitlist").length;

export function spotsLeft(capacity: number, rsvps: { status: string }[]): number {
  return Math.max(0, capacity - goingCount(rsvps));
}
