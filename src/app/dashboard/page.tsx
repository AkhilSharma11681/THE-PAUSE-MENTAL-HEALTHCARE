import { requireRole } from "@/modules/auth";

export default async function DashboardPage() {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);
  const isGuardian = user.role === "GUARDIAN";

  return (
    <main
      id="main-content"
      className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24 w-full flex flex-col justify-center"
    >
      <h1 className="font-heading text-2xl sm:text-3xl text-[var(--color-primary)] font-semibold mb-6">
        Dashboard
      </h1>
      <p className="text-base text-[var(--color-text)] leading-relaxed">
        Nothing here yet.
      </p>
      <p className="text-sm text-[var(--color-text-muted)] mt-2 leading-relaxed">
        Booking opens soon.
      </p>
      {isGuardian && (
        <p className="text-sm text-[var(--color-text-muted)] mt-2 leading-relaxed">
          Guardian access is not available yet.
        </p>
      )}
    </main>
  );
}
