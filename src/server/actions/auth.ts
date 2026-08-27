"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { setSessionCookie, clearSessionCookie } from "@/lib/auth";

const EmailInput = z.object({
  email: z.string().trim().toLowerCase().email("That does not look like an email address."),
  /** Sport slugs picked on the landing page, carried into onboarding. */
  sports: z.string().optional(),
});

export type AuthState = { error?: string } | undefined;

/**
 * The whole auth system: hand over an email, get an account. No password, no
 * verification mail. Existing users land on their dashboard, new users go to
 * onboarding with any sports they picked on the landing page already selected.
 */
export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = EmailInput.safeParse({
    email: formData.get("email"),
    sports: formData.get("sports"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check that email." };
  }

  const { email, sports } = parsed.data;
  const existing = await db.user.findUnique({
    where: { email },
    include: { _count: { select: { memberships: true } } },
  });

  let userId: string;
  let needsOnboarding: boolean;

  if (existing) {
    userId = existing.id;
    needsOnboarding = existing._count.memberships === 0;
  } else {
    // Name is derived from the address until they edit it in their profile.
    const name = email
      .split("@")[0]
      .split(/[._-]+/)
      .filter(Boolean)
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(" ");
    const created = await db.user.create({
      data: {
        email,
        name: name || "New member",
        avatarUrl: `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(email)}&backgroundColor=12161C`,
      },
    });
    userId = created.id;
    needsOnboarding = true;
  }

  await setSessionCookie(userId);
  revalidatePath("/", "layout");

  const query = sports ? `?sports=${encodeURIComponent(sports)}` : "";
  redirect(needsOnboarding ? `/join${query}` : "/sessions");
}

export async function signOut() {
  await clearSessionCookie();
  revalidatePath("/", "layout");
  redirect("/");
}

/**
 * Dev-only: jump between seeded accounts to test host vs. attendee views without
 * signing out. Refuses to run in production.
 */
export async function switchUser(formData: FormData) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("User switching is a development affordance only.");
  }
  const id = String(formData.get("userId") ?? "");
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new Error("No such user.");
  await setSessionCookie(user.id);
  revalidatePath("/", "layout");
}
