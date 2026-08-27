"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const SKILLS = ["CURIOUS", "BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"] as const;

export async function joinCrew(formData: FormData) {
  const user = await requireUser();
  const crewId = String(formData.get("crewId") ?? "");
  const skillLevel = z.enum(SKILLS).catch("CURIOUS").parse(formData.get("skillLevel"));

  const crew = await db.crew.findUnique({ where: { id: crewId } });
  if (!crew) throw new Error("No such crew.");

  const existing = await db.membership.findUnique({
    where: { userId_crewId: { userId: user.id, crewId } },
  });
  if (existing) return;

  await db.membership.create({ data: { userId: user.id, crewId, skillLevel } });
  await db.crew.update({ where: { id: crewId }, data: { memberCount: { increment: 1 } } });

  revalidatePath(`/crews/${crew.slug}`);
  revalidatePath("/crews");
  revalidatePath("/sessions");
}

export async function leaveCrew(formData: FormData) {
  const user = await requireUser();
  const crewId = String(formData.get("crewId") ?? "");
  const crew = await db.crew.findUnique({ where: { id: crewId } });
  if (!crew) throw new Error("No such crew.");

  const existing = await db.membership.findUnique({
    where: { userId_crewId: { userId: user.id, crewId } },
  });
  if (!existing) return;

  // Hosting something in this crew means you can't quietly walk away from it.
  const hosting = await db.session.count({
    where: { crewId, hostId: user.id, startsAt: { gt: new Date() }, status: { not: "cancelled" } },
  });
  if (hosting > 0) {
    throw new Error("You are hosting an upcoming session in this crew. Cancel it first.");
  }

  await db.membership.delete({ where: { id: existing.id } });
  await db.crew.update({ where: { id: crewId }, data: { memberCount: { decrement: 1 } } });

  revalidatePath(`/crews/${crew.slug}`);
  revalidatePath("/crews");
  revalidatePath("/sessions");
}

/** Change your own skill level in one crew, from the crew page or your profile. */
export async function setSkillLevel(formData: FormData) {
  const user = await requireUser();
  const crewId = String(formData.get("crewId") ?? "");
  const skillLevel = z.enum(SKILLS).parse(formData.get("skillLevel"));
  const certifications = String(formData.get("certifications") ?? "").slice(0, 300);

  await db.membership.update({
    where: { userId_crewId: { userId: user.id, crewId } },
    data: { skillLevel, certifications },
  });

  revalidatePath("/me");
  revalidatePath(`/u/${user.id}`);
  revalidatePath("/sessions");
}

/**
 * Onboarding, committed in one shot: metro, the crews they picked, and a skill
 * level per crew. Everything arrives in a single form so a half-finished
 * onboarding never leaves someone in a crew they didn't confirm.
 */
export async function completeOnboarding(formData: FormData) {
  const user = await requireUser();
  const metro = String(formData.get("metro") ?? "Miami");
  const crewIds = formData.getAll("crewId").map(String).filter(Boolean);

  await db.user.update({ where: { id: user.id }, data: { homeMetro: metro } });

  for (const crewId of crewIds) {
    const level = z.enum(SKILLS).catch("CURIOUS").parse(formData.get(`skill_${crewId}`));
    const existing = await db.membership.findUnique({
      where: { userId_crewId: { userId: user.id, crewId } },
    });
    if (existing) {
      await db.membership.update({ where: { id: existing.id }, data: { skillLevel: level } });
    } else {
      await db.membership.create({ data: { userId: user.id, crewId, skillLevel: level } });
      await db.crew.update({ where: { id: crewId }, data: { memberCount: { increment: 1 } } });
    }
  }

  revalidatePath("/", "layout");
  redirect("/sessions");
}
