"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const ProfileInput = z.object({
  name: z.string().trim().min(1, "You need a name.").max(60),
  bio: z.string().trim().max(400).optional().default(""),
  homeMetro: z.string().trim().max(60).optional().default("Miami"),
});

export type ProfileState = { error?: string; saved?: boolean } | undefined;

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const parsed = ProfileInput.safeParse({
    name: formData.get("name"),
    bio: formData.get("bio"),
    homeMetro: formData.get("homeMetro"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check those fields." };

  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath(`/u/${user.id}`);
  revalidatePath("/me");
  revalidatePath("/", "layout");
  return { saved: true };
}
