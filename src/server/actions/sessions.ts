"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const SKILLS = ["CURIOUS", "BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"] as const;

/**
 * The post form is meant to be fillable on a phone in under a minute, so only
 * six fields are required. Everything else is optional and lives behind
 * "Add details".
 */
const NewSession = z
  .object({
    crewId: z.string().min(1, "Pick a crew."),
    title: z.string().trim().min(4, "Give it a title people will recognise.").max(120),
    startsAt: z.string().min(1, "When is it?"),
    meetingPointName: z.string().trim().min(3, "Where are you meeting?"),
    capacity: z.coerce.number().int().min(1, "At least one spot.").max(60),
    minSkillLevel: z.enum(SKILLS),

    description: z.string().trim().max(4000).optional().default(""),
    durationMins: z.coerce.number().int().min(15).max(1440).optional().default(120),
    meetingPointNotes: z.string().trim().max(1000).optional().default(""),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    costDollars: z.coerce.number().min(0).max(100000).optional().default(0),
    costNotes: z.string().trim().max(300).optional().default(""),
    gearRequired: z.string().trim().max(2000).optional().default(""),
    isTrip: z.coerce.boolean().optional().default(false),
    tripEndsAt: z.string().optional().default(""),
  })
  .refine((v) => !v.isTrip || v.tripEndsAt.length > 0, {
    message: "A trip needs an end date.",
    path: ["tripEndsAt"],
  });

export type SessionFormState = { error?: string; field?: string } | undefined;

/** datetime-local gives "2026-09-04T06:30" with no zone. Treat it as Miami time. */
function parseMiamiLocal(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m;
  const guess = Date.UTC(+y, +mo - 1, +d, +h, +mi);
  const probe = new Date(guess);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  })
    .formatToParts(probe)
    .reduce<Record<string, string>>((acc, p) => {
      if (p.type !== "literal") acc[p.type] = p.value;
      return acc;
    }, {});
  const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return new Date(guess + (probe.getTime() - asUTC));
}

export async function createSession(
  _prev: SessionFormState,
  formData: FormData,
): Promise<SessionFormState> {
  const user = await requireUser();

  const raw = Object.fromEntries(formData.entries());
  const parsed = NewSession.safeParse({ ...raw, isTrip: formData.get("isTrip") === "on" });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue?.message ?? "Something in that form is off.", field: String(issue?.path[0] ?? "") };
  }
  const v = parsed.data;

  // You can only post into a crew you're actually in.
  const membership = await db.membership.findUnique({
    where: { userId_crewId: { userId: user.id, crewId: v.crewId } },
  });
  if (!membership) return { error: "You need to join that crew before you post in it.", field: "crewId" };

  const startsAt = parseMiamiLocal(v.startsAt);
  if (!startsAt) return { error: "That date did not parse.", field: "startsAt" };

  const tripEndsAt = v.isTrip && v.tripEndsAt ? parseMiamiLocal(v.tripEndsAt) : null;
  if (v.isTrip && tripEndsAt && tripEndsAt < startsAt) {
    return { error: "The trip ends before it starts.", field: "tripEndsAt" };
  }

  const created = await db.session.create({
    data: {
      crewId: v.crewId,
      hostId: user.id,
      title: v.title,
      description: v.description ?? "",
      startsAt,
      durationMins: v.durationMins ?? 120,
      meetingPointName: v.meetingPointName,
      meetingPointNotes: v.meetingPointNotes ?? "",
      // Default the pin to central Biscayne Bay when nobody dropped one.
      lat: v.lat ?? 25.7617,
      lng: v.lng ?? -80.1918,
      capacity: v.capacity,
      minSkillLevel: v.minSkillLevel,
      costCents: Math.round((v.costDollars ?? 0) * 100),
      costNotes: v.costNotes ?? "",
      gearRequired: v.gearRequired ?? "",
      isTrip: v.isTrip ?? false,
      tripEndsAt,
    },
  });

  // The host is going, by definition.
  await db.rSVP.create({ data: { sessionId: created.id, userId: user.id, status: "going" } });

  revalidatePath("/sessions");
  revalidatePath("/me");
  redirect(`/sessions/${created.id}`);
}

/** Host-only. Cancelling is soft: the roster stays so people can see what happened. */
export async function cancelSession(formData: FormData) {
  const user = await requireUser();
  const sessionId = String(formData.get("sessionId") ?? "");
  const session = await db.session.findUnique({ where: { id: sessionId } });
  if (!session) throw new Error("That session no longer exists.");
  if (session.hostId !== user.id) throw new Error("Only the host can cancel this session.");

  await db.session.update({ where: { id: sessionId }, data: { status: "cancelled" } });
  revalidatePath("/sessions");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/me");
}

/** Host-only, inline on the detail page. Deliberately a small surface. */
export async function updateSession(formData: FormData) {
  const user = await requireUser();
  const sessionId = String(formData.get("sessionId") ?? "");
  const session = await db.session.findUnique({ where: { id: sessionId } });
  if (!session) throw new Error("That session no longer exists.");
  if (session.hostId !== user.id) throw new Error("Only the host can edit this session.");

  const capacity = Number(formData.get("capacity"));
  const meetingPointNotes = String(formData.get("meetingPointNotes") ?? "");
  const data: { capacity?: number; meetingPointNotes?: string; status?: string } = {};

  if (Number.isFinite(capacity) && capacity >= 1 && capacity <= 60) data.capacity = capacity;
  data.meetingPointNotes = meetingPointNotes.slice(0, 1000);

  // Raising capacity should pull people off the waitlist immediately.
  if (data.capacity && data.capacity > session.capacity) {
    const going = await db.rSVP.count({ where: { sessionId, status: "going" } });
    const seats = data.capacity - going;
    if (seats > 0) {
      const next = await db.rSVP.findMany({
        where: { sessionId, status: "waitlist" },
        orderBy: { createdAt: "asc" },
        take: seats,
      });
      for (const r of next) {
        await db.rSVP.update({ where: { id: r.id }, data: { status: "going", promoted: true } });
      }
    }
    data.status = "open";
  }

  await db.session.update({ where: { id: sessionId }, data });
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath("/sessions");
}
