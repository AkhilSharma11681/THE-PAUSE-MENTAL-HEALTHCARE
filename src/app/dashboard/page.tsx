import Link from "next/link";
import { requireRole } from "@/modules/auth";
import { db } from "@/lib/db";
import { formatClinicianType } from "@/modules/clinicians";

export default async function DashboardPage() {
  const user = await requireRole(["PATIENT", "GUARDIAN"]);
  const isGuardian = user.role === "GUARDIAN";

  const clinicians = await db.clinicianProfile.findMany({
    where: {
      verificationStatus: "VERIFIED",
      deletedAt: null,
      user: {
        isActive: true,
      },
    },
    select: {
      id: true,
      type: true,
      user: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });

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

      <div className="mt-4 flex gap-4 text-sm">
        <Link
          href="/dashboard/profile"
          className="text-[var(--color-primary)] hover:underline"
        >
          Your profile
        </Link>
        <Link
          href="/dashboard/appointments"
          className="text-[var(--color-primary)] hover:underline"
        >
          Your appointments
        </Link>
      </div>

      <section className="mt-12 pt-8 border-t border-[var(--color-border)]">
        <h2 className="font-heading text-xl text-[var(--color-primary)] font-semibold mb-4">
          Our clinicians
        </h2>
        {clinicians.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
            Clinicians will appear here once they are verified.
          </p>
        ) : (
          <ul className="space-y-3">
            {clinicians.map((clinician) => (
              <li
                key={clinician.id}
                className="p-4 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
              >
                <Link
                  href={`/dashboard/clinicians/${clinician.id}`}
                  className="font-medium text-[var(--color-primary)] hover:underline"
                >
                  {clinician.user.name}
                </Link>
                <span className="text-sm text-[var(--color-text-muted)]">
                  {formatClinicianType(clinician.type)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
