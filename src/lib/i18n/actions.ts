"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { LOCALES, type Locale } from "./types";
import { HINDI_PORTAL_ENABLED } from "./config";

export async function setLocale(locale: Locale): Promise<void> {
  if (!HINDI_PORTAL_ENABLED) {
    return;
  }

  if (!LOCALES.includes(locale)) {
    return;
  }

  const cookieStore = await cookies();
  cookieStore.set("NEXT_LOCALE", locale, {
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
    sameSite: "lax",
  });

  const session = await auth();
  if (session?.user?.id) {
    await db.user.update({
      where: { id: session.user.id },
      data: {
        preferredLanguage: locale === "hi" ? "HI" : "EN",
      },
    });
  }

  revalidatePath("/", "layout");
}
