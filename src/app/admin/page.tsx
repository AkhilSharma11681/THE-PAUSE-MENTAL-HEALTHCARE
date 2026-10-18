import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { formatClinicianType } from "@/modules/clinicians";

// Strict clinical boundary: The admin area must not contain any UI, route, query, or import
// that reads or renders clinical data.

export default async function AdminPage() {
  await requireRole(["ADMIN"]);

  const clinicians = await db.clinicianProfile.findMany({
    where: {
      deletedAt: null,
    },
    select: {
      id: true,
      type: true,
      verificationStatus: true,
      rciNumber: true,
      registrationNumber: true,
      user: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main
      id="main-content"
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full"
    >
      <h1 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-semibold mb-6">
        Clinicians
      </h1>
      <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
        <table className="w-full text-left text-sm font-body border-collapse">
          <caption className="sr-only">Clinicians</caption>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Name
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Type
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Registration
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Status
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {clinicians.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-6 text-center text-[var(--color-text-muted)]"
                >
                  No clinicians yet.
                </td>
              </tr>
            ) : (
              clinicians.map((clinician) => {
                const hasRegistration = Boolean(
                  (clinician.rciNumber && clinician.rciNumber.trim().length > 0) ||
                  (clinician.registrationNumber && clinician.registrationNumber.trim().length > 0)
                );
                const regStatus = hasRegistration ? "RCI on file" : "Not on file";

                return (
                  <tr
                    key={clinician.id}
                    className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="p-3 font-medium text-[var(--color-text)]">
                      {clinician.user.name}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      {formatClinicianType(clinician.type)}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      {regStatus}
                    </td>
                    <td className="p-3 text-[var(--color-text-muted)]">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                        {clinician.verificationStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <Link
                        href={`/admin/clinicians/${clinician.id}`}
                        className="underline text-[var(--color-primary)] font-medium hover:opacity-80 transition-opacity min-h-[44px] inline-flex items-center"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
