"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { DEFAULT_LEVEL, effectiveLevel, meetsFloor, SKILL_LABEL } from "@/lib/skill";

export type RsvpResult = {
  ok: boolean;
  status?: "going" | "waitlist" | "cancelled";
  message?: string;
  /** A session in the same crew this person *can* join, when the floor blocks them. */
  alternative?: { id: string; title: string } | null;
};

const IdInput = z.object({ sessionId: z.string().min(1) });

/**
 * Join a session.
 *
 * Enforced here, not in the UI, because the UI is a suggestion and the server is
 * the truth:
 *  - the skill floor is a hard gate, checked against this user's level in *this
 *    crew's sport*, not some global level;
 *  - going over capacity silently becomes a waitlist place, in arrival order;
 *  - a cancelled session cannot be joined at all.
 */
export async function joinSession(formData: FormData): Promise<RsvpResult> {
  const user = await requireUser();
  const parsed = IdInput.safeParse({ sessionId: formData.get("sessionId") });
  if (!parsed.success) return { ok: false, message: "Missing session." };
  const { sessionId } = parsed.data;

  const result = await db.$transaction(async (tx) => {
    const session = await tx.session.findUnique({
      where: { id: sessionId },
      include: { crew: { include: { sport: true } } },
    });
    if (!session) return { ok: false, message: "That session no longer exists." };
    if (session.status === "cancelled") {
      return { ok: false, message: "The host cancelled this one." };
    }
    if (session.startsAt.getTime() < Date.now()) {
      return { ok: false, message: "That session has already happened." };
    }

    const membership = await tx.membership.findUnique({
      where: { userId_crewId: { userId: user.id, crewId: session.crewId } },
    });

    // Not in the crew yet? They count as CURIOUS, and joining the session joins
    // the crew — which is how a session in a neighbouring crew is one tap away.
    const level = effectiveLevel(membership?.skillLevel);

    if (!meetsFloor(level, session.minSkillLevel)) {
      // Find them somewhere to actually go instead of a dead end.
      const alternatives = await tx.session.findMany({
        where: {
          crewId: session.crewId,
          status: { in: ["open", "full"] },
          startsAt: { gt: new Date() },
          id: { not: session.id },
        },
        orderBy: { startsAt: "asc" },
        take: 10,
      });
      const reachable = alternatives.find((s) => meetsFloor(level, s.minSkillLevel));

      const yours = membership
        ? `You are ${SKILL_LABEL[level].toLowerCase()} in this crew`
        : "You are not in this crew yet";
      return {
        ok: false,
        message: `This one is set to ${SKILL_LABEL[session.minSkillLevel].toLowerCase()} and up. ${yours}. Nothing personal — the host needs everyone at the same level for this session.`,
        alternative: reachable ? { id: reachable.id, title: reachable.title } : null,
      };
    }

    if (!membership) {
      await tx.membership.create({
        // Joined at CURIOUS, not at the session's floor — the app should never
        // invent a skill level on somebody's behalf.
        data: { userId: user.id, crewId: session.crewId, skillLevel: DEFAULT_LEVEL },
      });
      await tx.crew.update({
        where: { id: session.crewId },
        data: { memberCount: { increment: 1 } },
      });
    }

    const goingCount = await tx.rSVP.count({ where: { sessionId, status: "going" } });
    const nextStatus = goingCount >= session.capacity ? "waitlist" : "going";

    const existing = await tx.rSVP.findUnique({
      where: { sessionId_userId: { sessionId, userId: user.id } },
    });
    if (existing && existing.status !== "cancelled") {
      return { ok: true, status: existing.status as "going" | "waitlist" };
    }

    if (existing) {
      // Re-joining after cancelling puts them at the back of the queue, which is
      // the fair reading of "you gave up your spot".
      await tx.rSVP.update({
        where: { id: existing.id },
        data: { status: nextStatus, createdAt: new Date(), promoted: false },
      });
    } else {
      await tx.rSVP.create({ data: { sessionId, userId: user.id, status: nextStatus } });
    }

    if (nextStatus === "going" && goingCount + 1 >= session.capacity) {
      await tx.session.update({ where: { id: sessionId }, data: { status: "full" } });
    }

    return { ok: true, status: nextStatus };
  });

  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/me");
  return result as RsvpResult;
}

/**
 * Drop out. If this frees a seat, the first person on the waitlist takes it and
 * gets flagged so their dashboard tells them they're in.
 */
export async function leaveSession(formData: FormData): Promise<RsvpResult> {
  const user = await requireUser();
  const parsed = IdInput.safeParse({ sessionId: formData.get("sessionId") });
  if (!parsed.success) return { ok: false, message: "Missing session." };
  const { sessionId } = parsed.data;

  const result = await db.$transaction(async (tx) => {
    const rsvp = await tx.rSVP.findUnique({
      where: { sessionId_userId: { sessionId, userId: user.id } },
    });
    if (!rsvp || rsvp.status === "cancelled") return { ok: true, status: "cancelled" as const };

    const session = await tx.session.findUnique({ where: { id: sessionId } });
    if (!session) return { ok: false, message: "That session no longer exists." };
    if (session.hostId === user.id) {
      return { ok: false, message: "You are hosting this. Cancel the session instead of dropping out of it." };
    }

    const wasGoing = rsvp.status === "going";
    await tx.rSVP.update({ where: { id: rsvp.id }, data: { status: "cancelled", promoted: false } });

    if (wasGoing) {
      const next = await tx.rSVP.findFirst({
        where: { sessionId, status: "waitlist" },
        orderBy: { createdAt: "asc" },
      });
      if (next) {
        await tx.rSVP.update({ where: { id: next.id }, data: { status: "going", promoted: true } });
      } else if (session.status === "full") {
        await tx.session.update({ where: { id: sessionId }, data: { status: "open" } });
      }
    }

    return { ok: true, status: "cancelled" as const };
  });

  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/me");
  return result as RsvpResult;
}

/** Host-only: mark somebody as having actually turned up. Gates the vouch flow. */
export async function toggleCheckIn(formData: FormData): Promise<RsvpResult> {
  const user = await requireUser();
  const sessionId = String(formData.get("sessionId") ?? "");
  const rsvpId = String(formData.get("rsvpId") ?? "");

  const session = await db.session.findUnique({ where: { id: sessionId } });
  if (!session) return { ok: false, message: "That session no longer exists." };
  if (session.hostId !== user.id) {
    return { ok: false, message: "Only the host can check people in." };
  }

  const rsvp = await db.rSVP.findUnique({ where: { id: rsvpId } });
  if (!rsvp || rsvp.sessionId !== sessionId) return { ok: false, message: "No such attendee." };

  await db.rSVP.update({ where: { id: rsvpId }, data: { checkedIn: !rsvp.checkedIn } });
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/me");
  return { ok: true };
}

/** Clears the "you got promoted off the waitlist" flag once it's been seen. */
export async function acknowledgePromotion(formData: FormData) {
  const user = await requireUser();
  const rsvpId = String(formData.get("rsvpId") ?? "");
  const rsvp = await db.rSVP.findUnique({ where: { id: rsvpId } });
  if (!rsvp || rsvp.userId !== user.id) return;
  await db.rSVP.update({ where: { id: rsvpId }, data: { promoted: false } });
  revalidatePath("/me");
}
