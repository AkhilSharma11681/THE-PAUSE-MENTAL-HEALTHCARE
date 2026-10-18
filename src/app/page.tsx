/**
 * src/app/page.tsx
 * Placeholder home page — task 1 foundation only.
 * No features implemented yet.
 */
export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1.5rem",
        padding: "2rem",
        backgroundColor: "var(--color-background)",
      }}
    >
      {/* Wordmark */}
      <h1
        style={{
          fontFamily: "var(--font-heading)",
          fontSize: "clamp(2.5rem, 8vw, 5rem)",
          fontWeight: 300,
          letterSpacing: "0.12em",
          color: "var(--color-primary)",
          textAlign: "center",
        }}
      >
        THE PAUSE
      </h1>

      {/* Hindi tagline */}
      <p
        className="font-devanagari"
        style={{
          fontSize: "1.125rem",
          color: "var(--color-text-muted)",
          textAlign: "center",
          letterSpacing: "0.04em",
        }}
      >
        मानसिक स्वास्थ्य के लिए एक विराम
      </p>

      {/* Subtitle */}
      <p
        style={{
          fontSize: "1rem",
          color: "var(--color-text)",
          opacity: 0.7,
          textAlign: "center",
          maxWidth: "32ch",
          lineHeight: 1.6,
        }}
      >
        Mental healthcare platform — coming soon.
      </p>

      {/* Decorative divider */}
      <div
        aria-hidden="true"
        style={{
          width: "3rem",
          height: "2px",
          backgroundColor: "var(--color-secondary)",
          borderRadius: "1px",
          opacity: 0.5,
        }}
      />
    </main>
  );
}
