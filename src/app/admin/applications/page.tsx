import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { formatClinicianType } from "@/modules/clinicians";

// Strict clinical boundary: The admin area must not contain any UI, route, query, or import
// that reads or renders clinical data.

function formatIstDateTime(date: Date): string {
  const d = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  const t = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${d}, ${t} IST`;
}

function formatStatus(status: string): string {
  switch (status) {
    case "SUBMITTED":
      return "Submitted";
    case "UNDER_REVIEW":
      return "Under review";
    case "SHORTLISTED":
      return "Shortlisted";
    case "REJECTED":
      return "Rejected";
    case "HIRED":
      return "Hired";
    default:
      return status;
  }
}

export default async function AdminApplicationsPage() {
  await requireRole(["ADMIN"]);

  const applications = await db.careerApplication.findMany({
    select: {
      id: true,
      applicantName: true,
      professionalType: true,
      yearsOfExperience: true,
      status: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main
      id="main-content"
      className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div>
        <Link
          href="/admin"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
        >
          ← Back to Clinicians
        </Link>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="font-heading text-xl sm:text-2xl text-[var(--color-primary)] font-semibold">
          Applications
        </h1>
      </div>

      <div className="w-full overflow-x-auto border border-[var(--color-border)] rounded-md bg-[var(--color-card)]">
        <table className="w-full text-left text-sm font-body border-collapse">
          <caption className="sr-only">Applications</caption>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Name
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Role
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Experience
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Status
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Submitted (IST)
              </th>
              <th scope="col" className="p-3 font-medium text-[var(--color-text)]">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {applications.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="p-6 text-center text-[var(--color-text-muted)]"
                >
                  No applications yet.
                </td>
              </tr>
            ) : (
              applications.map((app) => (
                <tr
                  key={app.id}
                  className="border-b border-[var(--color-border)] last:border-b-0 hover:bg-[var(--color-surface)] transition-colors"
                >
                  <td className="p-3 font-medium text-[var(--color-text)]">
                    {app.applicantName}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {formatClinicianType(app.professionalType)}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {app.yearsOfExperience} {app.yearsOfExperience === 1 ? "yr" : "yrs"}
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border border-[var(--color-border)]">
                      {formatStatus(app.status)}
                    </span>
                  </td>
                  <td className="p-3 text-[var(--color-text-muted)]">
                    {formatIstDateTime(app.createdAt)}
                  </td>
                  <td className="p-3">
                    <Link
                      href={`/admin/applications/${app.id}`}
                      className="underline text-[var(--color-primary)] font-medium hover:opacity-80 transition-opacity min-h-[44px] inline-flex items-center"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
