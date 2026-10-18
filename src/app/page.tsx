import type { Metadata } from 'next';
import { Navbar, Footer } from '@/components/ui';

export const metadata: Metadata = {
  title: 'THE PAUSE — Mental Healthcare | Dwarka, New Delhi & Online',
  description: 'A place to stop. Mental healthcare in Dwarka, New Delhi and online.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      hi: '/hi',
    },
  },
};

export default function HomePage() {
  return (
    <div lang="en" className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-text)]">
      <Navbar currentLang="en" />

      <main id="main-content" className="flex-1">
        {/* Section 1: First screen */}
        <section
          aria-labelledby="section-1-heading"
          className="relative min-h-[calc(100svh-7.5rem)] sm:min-h-[calc(100svh-6.75rem)] flex flex-col justify-between overflow-hidden px-4 sm:px-6"
        >
          {/* Content area with breathing circle */}
          <div className="relative max-w-4xl mx-auto w-full flex-1 flex flex-col justify-center py-12 sm:py-16">
            {/* Single motion: thin 1px outline circle breathing */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[78%] sm:top-1/2 left-[75%] sm:left-[86%] lg:left-[75%] w-[120px] h-[120px] sm:w-[200px] sm:h-[200px] lg:w-[260px] lg:h-[260px] rounded-full border border-[var(--color-secondary)] breathing-circle z-0"
            />

            <div className="max-w-[65ch] text-left space-y-4 relative z-10">
              <h1
                id="section-1-heading"
                className="font-heading text-3xl sm:text-4xl md:text-5xl text-[var(--color-primary)] font-normal tracking-tight leading-tight w-fit"
              >
                There&apos;s no hurry here.
              </h1>
              <p className="font-heading text-xl sm:text-2xl md:text-3xl text-[var(--color-text-muted)] font-normal leading-relaxed w-fit">
                Take a long breath.
              </p>
            </div>
          </div>

          <div className="max-w-4xl mx-auto w-full pb-6 sm:pb-8 relative z-10">
            <a
              href="#section-2"
              className="text-xs sm:text-sm text-[var(--color-text-muted)] tracking-widest uppercase hover:text-[var(--color-primary)] min-h-[44px] min-w-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-xs transition-colors"
            >
              Scroll
            </a>
          </div>
        </section>

        {/* Section 2 */}
        <section
          id="section-2"
          className="py-16 sm:py-24 border-b border-[var(--color-border)] px-4 sm:px-6 scroll-mt-16"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-6 text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
              <div className="space-y-2">
                <p>Most of us are running some kind of race.</p>
                <p>Somewhere along the way, we lose touch with what we actually feel.</p>
              </div>

              <div className="space-y-2">
                <p>THE PAUSE is a place to stop.</p>
                <p>No rush, no judgement. Just room to look inward.</p>
              </div>

              <p>And you don&apos;t have to ask anyone&apos;s permission to stop.</p>
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section
          className="py-16 sm:py-24 border-b border-[var(--color-border)] px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-6 text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
              <div className="space-y-2">
                <p>Often, people who look successful and sorted from the outside.</p>
                <p>Inside, they&apos;re tired. Lonely. Going around in the same circle.</p>
              </div>

              <div className="space-y-2">
                <p>Stuck overthinking. Worn down by relationships or career.</p>
                <p>Somewhere along the way, they&apos;ve drifted away from themselves.</p>
              </div>

              <p>If that sounds familiar, this place is for you.</p>
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section
          aria-labelledby="section-4-heading"
          className="py-16 sm:py-24 border-b border-[var(--color-border)] px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-6">
              <h2
                id="section-4-heading"
                className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-normal tracking-tight"
              >
                How we work
              </h2>

              <div className="space-y-6 text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
                <p>No textbook formulas. No sitting across and handing out advice.</p>
                <p>We don&apos;t see a diagnosis. We see a person, with their own story.</p>
                <div className="space-y-2">
                  <p>We won&apos;t tell you everything will be fine soon.</p>
                  <p>We don&apos;t rush the process, and we don&apos;t push our opinions on you.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section
          aria-labelledby="section-5-heading"
          className="py-16 sm:py-24 border-b border-[var(--color-border)] px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-8">
              <h2
                id="section-5-heading"
                className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-normal tracking-tight"
              >
                Our team
              </h2>

              <p className="text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
                THE PAUSE was started by Nikhil and Japnit.
              </p>

              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    Nikhil Sharma
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    Co-founder, Clinical Psychologist · RCI registered · 5+ years of experience
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    Japnit
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    Co-founder, Counselling Psychologist
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    Rosita
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    Child Psychologist (Art Therapist)
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    Alisha
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    Rehabilitation Psychologist
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6 */}
        <section
          aria-labelledby="section-6-heading"
          className="py-16 sm:py-24 px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-6">
              <h2
                id="section-6-heading"
                className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-normal tracking-tight"
              >
                How to begin
              </h2>

              <div className="space-y-3 text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
                <p>You can meet online, or at our clinic in Dwarka, New Delhi.</p>
                <p>Contact: [How to reach us to be added]</p>
                <p>Session timings: [Session timings to be confirmed]</p>
                <p>Fee: [Session fee to be added]</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer currentLang="en" />
    </div>
  );
}
