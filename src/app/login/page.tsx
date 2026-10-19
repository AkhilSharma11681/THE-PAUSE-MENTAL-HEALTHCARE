import type { Metadata } from "next";
import { signIn } from "@/lib/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { z } from "zod";

import { getLocale, getDict } from "@/lib/i18n/server";
import { LanguageSwitch } from "@/components/LanguageSwitch";

// TODO: Before public launch: consent capture, privacy policy, terms, lawyer review.

export const metadata: Metadata = {
  title: "Sign in — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

const emailSchema = z.string().email();

async function handleSignIn(formData: FormData) {
  "use server";
  const rawEmail = formData.get("email");
  const parsed = emailSchema.safeParse(rawEmail);
  if (!parsed.success) {
    return;
  }

  // The login form must not reveal whether an email already has an account.
  // NextAuth magic-link flow creates token and sends verification link uniformly.
  await signIn("resend", {
    email: parsed.data.trim().toLowerCase(),
    redirectTo: "/auth/redirect",
  });
}

// Language comes from a per-user cookie, so this route cannot be prerendered.
export const instant = false;

export default async function LoginPage() {
  const locale = await getLocale();
  const dict = await getDict(locale);

  return (
    <main
      id="main-content"
      lang={locale}
      className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12"
    >
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="flex justify-end">
          <LanguageSwitch currentLocale={locale} />
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
            {dict.login.heading}
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
            {dict.login.description}
          </p>
        </header>

        <form action={handleSignIn} className="flex flex-col gap-5">
          <Input
            label={dict.login.emailLabel}
            id="email-input"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={dict.login.emailPlaceholder}
          />

          <Button type="submit" variant="primary" className="w-full">
            {dict.login.sendLink}
          </Button>
        </form>
      </div>
    </main>
  );
}
