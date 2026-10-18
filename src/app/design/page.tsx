// src/app/design/page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import {
  Logo,
  CrisisBar,
  Navbar,
  Footer,
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Alert,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui';

export const metadata = {
  title: 'Design System & Component Library — THE PAUSE',
  description: 'Development-only review of design system foundations, components, and accessibility.',
};

export default function DesignPage() {
  // Development-only preview: strictly forbidden and returns 404 in production
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)] font-body py-10 px-4 md:px-8">
      <div className="max-w-[72rem] mx-auto space-y-12">
        {/* Top Banner & Introduction */}
        <header className="space-y-4 border-b border-[var(--color-border)] pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-[var(--color-surface)] text-[var(--color-text-muted)] border border-[var(--color-border)]">
            <span>Development Only Preview</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)]" />
            <span>notFound() in production</span>
          </div>
          <h1 className="font-heading font-semibold text-3xl sm:text-4xl text-[var(--color-primary)]">
            Design System Foundation
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-muted)] max-w-2xl leading-relaxed">
            Platform UI guidelines for <strong>THE PAUSE</strong>. Rules: calm, human, plain language.
            No gradients, no glow, no shadows heavier than a 1px border look, no stock imagery, no emoji, slow minimal motion.
          </p>
        </header>

        <main className="space-y-12">
        {/* SECTION 1: Color Tokens & Contrast */}
        <section aria-labelledby="section-colors" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-colors" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              1. Color Tokens & Contrast Ratios
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              All body text tokens score &ge; 4.5:1 on beige (#F5EFE4) and card (#FFFDF8).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[#2F4A3C] text-[#FFFDF8]">
              <span className="font-semibold block">Primary</span>
              <span className="opacity-90 block">#2F4A3C</span>
              <span className="mt-2 inline-block text-[10px] opacity-80">8.47:1 (AAA)</span>
            </div>
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[#7E9C88] text-[#1F2A24]">
              <span className="font-semibold block">Secondary</span>
              <span className="opacity-90 block">#7E9C88</span>
              <span className="mt-2 inline-block text-[10px] opacity-80">Border/Icon only</span>
            </div>
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[#1F2A24] text-[#FFFDF8]">
              <span className="font-semibold block">Text</span>
              <span className="opacity-90 block">#1F2A24</span>
              <span className="mt-2 inline-block text-[10px] opacity-80">12.97:1 (AAA)</span>
            </div>
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[#4F6354] text-[#FFFDF8]">
              <span className="font-semibold block">Text Muted</span>
              <span className="opacity-90 block">#4F6354</span>
              <span className="mt-2 inline-block text-[10px] opacity-80">5.65:1 (AA)</span>
            </div>
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[#B5654A] text-[#FFFDF8]">
              <span className="font-semibold block">Alert Border</span>
              <span className="opacity-90 block">#B5654A</span>
              <span className="mt-2 inline-block text-[10px] opacity-80">3.73:1 (Border only)</span>
            </div>
            <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[#943B22] text-[#FFFDF8]">
              <span className="font-semibold block">Alert Text</span>
              <span className="opacity-90 block">#943B22</span>
              <span className="mt-2 inline-block text-[10px] opacity-80">6.31:1 (AA)</span>
            </div>
          </div>
        </section>

        {/* SECTION 2: Typography */}
        <section aria-labelledby="section-type" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-type" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              2. Typography (Fraunces, Inter, Noto Sans Devanagari)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Loaded via next/font with display: swap and zero layout shift.
            </p>
          </div>

          <div className="bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)] space-y-4">
            <div>
              <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">
                Headings — Fraunces Serif
              </span>
              <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--color-primary)]">
                A quiet space for thought and healing.
              </h3>
            </div>
            <div>
              <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">
                Body — Inter Sans
              </span>
              <p className="font-body text-sm text-[var(--color-text)] max-w-2xl leading-relaxed">
                We believe mental healthcare should feel steady, respectful, and transparent. Consultations with licensed psychologists and psychiatrists, in-person at Dwarka or privately online.
              </p>
            </div>
            <div>
              <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">
                Devanagari — Noto Sans Devanagari
              </span>
              <p className="font-devanagari text-base text-[var(--color-text-muted)]">
                मानसिक स्वास्थ्य के लिए एक विराम — शांत, संवेदनशील और सुरक्षित परामर्श।
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 3: Logo */}
        <section aria-labelledby="section-logo" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-logo" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              3. Logo Component
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Two soft vertical bars in forest green beside the wordmark in Fraunces, or bars-only icon mode.
            </p>
          </div>

          <div className="bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)] flex flex-wrap items-center gap-8">
            <div className="space-y-2">
              <span className="text-xs text-[var(--color-text-muted)] block">Size: Small (sm)</span>
              <Logo size="sm" />
            </div>
            <div className="space-y-2">
              <span className="text-xs text-[var(--color-text-muted)] block">Size: Medium (md - default)</span>
              <Logo size="md" />
            </div>
            <div className="space-y-2">
              <span className="text-xs text-[var(--color-text-muted)] block">Size: Large (lg)</span>
              <Logo size="lg" />
            </div>
            <div className="space-y-2">
              <span className="text-xs text-[var(--color-text-muted)] block">Bars Only (sm, md, lg)</span>
              <div className="flex items-center gap-4">
                <Logo barsOnly size="sm" />
                <Logo barsOnly size="md" />
                <Logo barsOnly size="lg" />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Buttons */}
        <section aria-labelledby="section-buttons" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-buttons" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              4. Buttons
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Variants: primary, secondary, subtle. Enforces minimum 44px touch target, visible focus ring, and disabled/loading states.
            </p>
          </div>

          <div className="bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)] space-y-6">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                Variants (Default State, &ge; 44px touch target)
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary Action</Button>
                <Button variant="subtle">Subtle Action</Button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                Sizes (sm, md, lg)
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" size="sm">Small (44px min)</Button>
                <Button variant="primary" size="md">Medium (44px min)</Button>
                <Button variant="primary" size="lg">Large (48px min)</Button>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                Disabled & Loading States
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary" disabled>
                  Disabled Primary
                </Button>
                <Button variant="secondary" disabled>
                  Disabled Secondary
                </Button>
                <Button variant="primary" isLoading>
                  Saving Session
                </Button>
                <Button variant="secondary" isLoading>
                  Cancelling
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Inputs */}
        <section aria-labelledby="section-inputs" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-inputs" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              5. Inputs
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Always includes visible label, hint text, and error text programmatically bound via aria-describedby and aria-invalid.
            </p>
          </div>

          <div className="bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)] grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Full Name"
              placeholder="e.g. Priya Sharma"
              required
              hint="Enter your legal name as on photo ID"
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="priya@example.com"
              required
              hint="Session booking receipts will be sent here"
            />
            <Input
              label="Phone Number"
              type="tel"
              defaultValue="+91 98765"
              required
              error="Please enter a valid 10-digit Indian mobile number"
            />
            <Input
              label="Guardian Name (Optional)"
              placeholder="Required only for minors under 18"
              disabled
              hint="Disabled when patient is verified as an adult"
            />
          </div>
        </section>

        {/* SECTION 6: Cards */}
        <section aria-labelledby="section-cards" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-cards" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              6. Card Component
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Clean 1px border aesthetic without heavy drop shadows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Individual Therapy Session</CardTitle>
                <CardDescription>50-minute clinical consultation with a licensed psychologist.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs sm:text-sm text-[var(--color-text)]">
                  Available in-person at our Dwarka clinic or securely online across India. Tailored for anxiety, mood concerns, and stress management.
                </p>
              </CardContent>
              <CardFooter>
                <span className="font-semibold text-sm text-[var(--color-primary)]">₹ 2,000 / session</span>
                <Button variant="primary" size="sm">Select Slot</Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Psychiatric Assessment</CardTitle>
                <CardDescription>60-minute comprehensive clinical diagnostic evaluation.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs sm:text-sm text-[var(--color-text)]">
                  Diagnostic evaluation by an MD Psychiatrist registered with NMC. Includes medication review and digital prescription where clinically indicated.
                </p>
              </CardContent>
              <CardFooter>
                <span className="font-semibold text-sm text-[var(--color-primary)]">₹ 2,800 / session</span>
                <Button variant="secondary" size="sm">Details</Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* SECTION 7: Alerts */}
        <section aria-labelledby="section-alerts" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-alerts" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              7. Alerts
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Variants: info, success, warning, crisis. All text uses AA-safe tokens. No emojis in UI (clean SVGs only).
            </p>
          </div>

          <div className="space-y-4">
            <Alert variant="info" title="Session Confirmation Window">
              Your appointment hold is reserved for 15 minutes while payment processing completes.
            </Alert>
            <Alert variant="success" title="Booking Confirmed">
              Your consultation with Dr. Aruna Sen is confirmed for Monday, Oct 20 at 10:00 AM IST.
            </Alert>
            <Alert variant="warning" title="Rescheduling Policy">
              Cancellations made within 24 hours of the appointment time incur a 50% cancellation fee.
            </Alert>
            <Alert variant="crisis" title="Immediate Safety Notice">
              If you are having active thoughts of suicide or self-harm, please reach out now. Call Tele-MANAS at 14416 or 112 immediately.
            </Alert>
          </div>
        </section>

        {/* SECTION 8: Dialog Modal */}
        <section aria-labelledby="section-dialog" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-dialog" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              8. Dialog (@radix-ui/react-dialog)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Accessible modal dialog with focus lock, escape key handling, and high-contrast styling.
            </p>
          </div>

          <div className="bg-[var(--color-card)] p-6 rounded-lg border border-[var(--color-border)] flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[var(--color-primary)]">Cancel Appointment Dialog</h3>
              <p className="text-xs text-[var(--color-text-muted)]">Opens an accessible confirmation dialog with interactive controls.</p>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary" size="md">
                  Open Dialog Preview
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cancel Consultation Hold?</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to release this time slot? Another client may book it immediately.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-2 text-sm text-[var(--color-text-muted)]">
                  Holds are strictly maintained for 15 minutes before being expired. No penalty is incurred if released before confirmation.
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="subtle" size="sm">Keep Hold</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="primary" size="sm">Confirm Release</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </section>

        {/* SECTION 9: Crisis Bar & Navigation */}
        <section aria-labelledby="section-nav" className="space-y-6">
          <div className="border-b border-[var(--color-border)] pb-2">
            <h2 id="section-nav" className="font-heading font-semibold text-xl text-[var(--color-primary)]">
              9. CrisisBar, Navbar & Footer
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-text-muted)]">
              Persistent crisis helpline links, responsive navigation bar, and plain disclaimer footer.
            </p>
          </div>

          <div className="space-y-6 border border-[var(--color-border)] rounded-lg overflow-hidden bg-[var(--color-card)]">
            <div className="p-4 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
              <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider block">
                Component: CrisisBar (Non-dismissible, on every page)
              </span>
            </div>
            <CrisisBar />

            <div className="p-4 bg-[var(--color-surface)] border-y border-[var(--color-border)]">
              <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider block">
                Component: Navbar
              </span>
            </div>
            <Navbar />

            <div className="p-4 bg-[var(--color-surface)] border-y border-[var(--color-border)]">
              <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider block">
                Component: Footer (Plain, includes emergency service disclaimer)
              </span>
            </div>
            <Footer />
          </div>
        </section>
      </main>
      </div>
    </div>
  );
}
