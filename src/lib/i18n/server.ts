import "server-only";

import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Locale, Dictionary } from "./types";
import { en } from "./en";
import { hi } from "./hi";
import { HINDI_PORTAL_ENABLED } from "./config";

export async function getLocale(): Promise<Locale> {
  if (!HINDI_PORTAL_ENABLED) {
    return "en";
  }

  const session = await auth();
  if (session?.user?.id) {
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { preferredLanguage: true },
    });
    if (user?.preferredLanguage === "HI") {
      return "hi";
    }
    if (user?.preferredLanguage) {
      return "en";
    }
  }

  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
  if (cookieLocale === "hi") {
    return "hi";
  }

  return "en";
}

export async function getDict(locale?: Locale): Promise<Dictionary> {
  const activeLocale = locale ?? (await getLocale());
  return activeLocale === "hi" ? hi : en;
}
