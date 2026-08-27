"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const VouchInput = z.object({
  toUserId: z.string().min(1),
  sessionId: z.string().min(1),
  note: z.string().trim().max(280).optional().default(""),
});

export type VouchResult = { ok: boolean; message?: string };

/**
 * A vouch is only worth something if it can't be handed out to strangers, so the
 * rule is enforced here: both people must have been checked in to the same past
 * session. The sport is taken from that session's crew, so vouches are
 * per-sport — being a trusted diver says nothing about your bike handling.
 */
export async function vouchFor(formData: FormData): Promise<VouchResult> {
  const user = await requireUser();
  const parsed = VouchInput.safeParse({
    toUserId: formData.get("toUserId"),
    sessionId: formData.get("sessionId"),
    note: formData.get("note"),
  });
  if (!parsed.success) return { ok: false, message: "Missing details." };
  const { toUserId, sessionId, note } = parsed.data;

  if (toUserId === user.id) return { ok: false, message: "You cannot vouch for yourself." };

  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: { crew: true, rsvps: true },
  });
  if (!session) return { ok: false, message: "That session no longer exists." };
  if (session.startsAt.getTime() > Date.now()) {
    return { ok: false, message: "Go on the session first." };
  }

  const mine = session.rsvps.find((r) => r.userId === user.id);
  const theirs = session.rsvps.find((r) => r.userId === toUserId);
  if (!mine?.checkedIn || !theirs?.checkedIn) {
    return { ok: false, message: "You can only vouch for someone you were both checked in with." };
  }

  try {
    await db.vouch.create({
      data: { fromUserId: user.id, toUserId, sportId: session.crew.sportId, note },
    });
  } catch {
    return { ok: false, message: "You have already vouched for them in this sport." };
  }

  revalidatePath("/me");
  revalidatePath(`/u/${toUserId}`);
  return { ok: true };
}
