import type { Metadata } from 'next';
import { Navbar, Footer } from '@/components/ui';

export const metadata: Metadata = {
  title: 'THE PAUSE — मानसिक स्वास्थ्य | द्वारका, नई दिल्ली और ऑनलाइन',
  description: 'ठहरने की एक जगह। मानसिक स्वास्थ्य सेवा — द्वारका, नई दिल्ली और ऑनलाइन।',
  alternates: {
    canonical: '/hi',
    languages: {
      en: '/',
      hi: '/hi',
    },
  },
};

export default function HindiHomePage() {
  return (
    <div
      lang="hi"
      className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-text)] font-devanagari"
    >
      <Navbar currentLang="hi" />

      <main id="main-content" className="flex-1">
        {/* Section 1: First screen */}
        <section
          aria-labelledby="section-1-heading-hi"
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
                id="section-1-heading-hi"
                className="font-heading text-3xl sm:text-4xl md:text-5xl text-[var(--color-primary)] font-normal tracking-tight leading-tight w-fit"
              >
                यहाँ कोई जल्दी नहीं है।
              </h1>
              <p className="font-heading text-xl sm:text-2xl md:text-3xl text-[var(--color-text-muted)] font-normal leading-relaxed w-fit">
                एक लंबी साँस लीजिए।
              </p>
            </div>
          </div>

          <div className="max-w-4xl mx-auto w-full pb-6 sm:pb-8 relative z-10">
            <a
              href="#section-2"
              className="text-xs sm:text-sm text-[var(--color-text-muted)] tracking-widest hover:text-[var(--color-primary)] min-h-[44px] min-w-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 rounded-xs transition-colors"
            >
              नीचे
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
                <p>हम सब किसी न किसी दौड़ में भाग रहे हैं।</p>
                <p>भागते-भागते अपनी ही फ़ीलिंग्स से कट जाते हैं।</p>
              </div>

              <div className="space-y-2">
                <p>THE PAUSE वो जगह है जहाँ आप ठहर सकते हैं।</p>
                <p>बिना जल्दी के, बिना किसी जजमेंट के, अंदर देख सकते हैं।</p>
              </div>

              <p>और रुकने के लिए यहाँ किसी से पूछना नहीं पड़ता।</p>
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
                <p>अक्सर ऐसे लोग आते हैं जो बाहर से बहुत सक्सेसफ़ुल और सॉर्टेड लगते हैं।</p>
                <p>पर अंदर से थके हुए होते हैं। अकेले। एक ही सर्कल में घूमते हुए।</p>
              </div>

              <p>कभी ओवरथिंकिंग में फँसे, कभी रिश्तों या करियर के दबाव में खुद से ही दूर हो चुके।</p>

              <p>अगर आपको ऐसा कुछ लगता है, तो ये जगह आपके लिए है।</p>
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section
          aria-labelledby="section-4-heading-hi"
          className="py-16 sm:py-24 border-b border-[var(--color-border)] px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-6">
              <h2
                id="section-4-heading-hi"
                className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-normal tracking-tight"
              >
                हम कैसे काम करते हैं
              </h2>

              <div className="space-y-6 text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
                <p>हम किताबी फ़ॉर्मूला नहीं देते। बैठकर एडवाइस भी नहीं देते।</p>
                <p>आपको डायग्नोसिस का लेबल नहीं, एक इंसान की तरह देखते हैं, आपकी अपनी कहानी के साथ।</p>
                <div className="space-y-2">
                  <p>हम कभी नहीं कहेंगे कि &quot;सब जल्दी ठीक हो जाएगा।&quot;</p>
                  <p>प्रोसेस को जल्दी में नहीं करते, और अपनी राय आप पर थोपते नहीं।</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section
          aria-labelledby="section-5-heading-hi"
          className="py-16 sm:py-24 border-b border-[var(--color-border)] px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-8">
              <h2
                id="section-5-heading-hi"
                className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-normal tracking-tight"
              >
                हमारी टीम
              </h2>

              <p className="text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
                THE PAUSE को निखिल और जपनीत ने मिलकर शुरू किया है।
              </p>

              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    निखिल शर्मा
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    को-फ़ाउंडर, क्लिनिकल साइकोलॉजिस्ट · RCI रजिस्टर्ड · 5+ साल का अनुभव
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    जपनीत
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    को-फ़ाउंडर, काउंसलिंग साइकोलॉजिस्ट
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    रोसिता
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    चाइल्ड साइकोलॉजिस्ट (आर्ट थेरेपिस्ट)
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-normal">
                    अलीशा
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--color-text-muted)] mt-1">
                    रिहैबिलिटेशन साइकोलॉजिस्ट
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6 */}
        <section
          aria-labelledby="section-6-heading-hi"
          className="py-16 sm:py-24 px-4 sm:px-6"
        >
          <div className="max-w-4xl mx-auto">
            <div className="max-w-[65ch] text-left space-y-6">
              <h2
                id="section-6-heading-hi"
                className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-normal tracking-tight"
              >
                शुरू कैसे करें
              </h2>

              <div className="space-y-3 text-base sm:text-lg leading-relaxed text-[var(--color-text)]">
                <p>आप ऑनलाइन मिल सकते हैं, या द्वारका, नई दिल्ली के हमारे क्लिनिक में।</p>
                <p>संपर्क: [How to reach us to be added]</p>
                <p>सेशन का समय: [Session timings to be confirmed]</p>
                <p>फ़ीस: [Session fee to be added]</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer currentLang="hi" />
    </div>
  );
}
