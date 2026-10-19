import type { Metadata } from "next";
import { Navbar, Footer } from "@/components/ui";
import { CareersForm } from "./CareersForm";

export const metadata: Metadata = {
  title: "Work with us — THE PAUSE",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CareersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-text)]">
      <Navbar currentLang="en" />
      <main
        id="main-content"
        className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-12"
      >
        <div className="space-y-6">
          <header className="space-y-2">
            <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold">
              Work with us
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-text-muted)] leading-relaxed">
              If you are a psychologist, counsellor or psychiatrist and would like to work with THE PAUSE, tell us about yourself.
            </p>
          </header>

          <CareersForm />
        </div>
      </main>
      <Footer currentLang="en" />
    </div>
  );
}
