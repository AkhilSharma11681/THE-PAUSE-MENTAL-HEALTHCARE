import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import { formatClinicianType } from "@/modules/clinicians";
import { ApplicationStatusForm } from "./ApplicationStatusForm";

// Strict clinical boundary: The admin area must not contain any UI, route, query, or import
// that reads or renders clinical data.

interface AdminApplicationDetailPageProps {
  params: Promise<{ id: string }>;
}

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

function formatLanguage(lang: string): string {
  switch (lang) {
    case "EN":
      return "English";
    case "HI":
      return "Hindi";
    case "PA":
      return "Punjabi";
    case "TA":
      return "Tamil";
    case "BN":
      return "Bengali";
    case "OTHER":
      return "Other";
    default:
      return lang;
  }
}

export default async function AdminApplicationDetailPage({
  params,
}: AdminApplicationDetailPageProps) {
  await requireRole(["ADMIN"]);
  const { id } = await params;

  const application = await db.careerApplication.findUnique({
    where: { id },
    select: {
      id: true,
      applicantName: true,
      email: true,
      phone: true,
      professionalType: true,
      rciNumber: true,
      yearsOfExperience: true,
      languages: true,
      resumeUrl: true,
      message: true,
      status: true,
      reviewedAt: true,
      reviewedByAdmin: {
        select: {
          name: true,
        },
      },
      createdAt: true,
    },
  });

  if (!application) {
    notFound();
  }

  return (
    <main
      id="main-content"
      className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div>
        <Link
          href="/admin/applications"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
        >
          ← Back to Applications
        </Link>
      </div>

      <div className="border-b border-[var(--color-border)] pb-4">
        <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold">
          {application.applicantName}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {formatClinicianType(application.professionalType)} · Submitted on{" "}
          {formatIstDateTime(application.createdAt)}
        </p>
        {application.reviewedAt && application.reviewedByAdmin && (
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Reviewed on {formatIstDateTime(application.reviewedAt)} by{" "}
            {application.reviewedByAdmin.name}
          </p>
        )}
      </div>

      {/* Submitted Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[var(--color-card)] border border-[var(--color-border)] p-6 rounded-md">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Email
          </h2>
          <p className="text-sm text-[var(--color-text)] mt-1 select-all">
            {application.email}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Phone
          </h2>
          <p className="text-sm text-[var(--color-text)] mt-1">
            {application.phone || "[Not provided]"}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Role
          </h2>
          <p className="text-sm text-[var(--color-text)] mt-1">
            {formatClinicianType(application.professionalType)}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Registration number
          </h2>
          <p className="text-sm text-[var(--color-text)] mt-1">
            {application.rciNumber || "[Not provided]"}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Years of experience
          </h2>
          <p className="text-sm text-[var(--color-text)] mt-1">
            {application.yearsOfExperience}{" "}
            {application.yearsOfExperience === 1 ? "year" : "years"}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Languages
          </h2>
          <p className="text-sm text-[var(--color-text)] mt-1">
            {application.languages.length > 0
              ? application.languages.map(formatLanguage).join(", ")
              : "[None specified]"}
          </p>
        </div>

        <div className="md:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] mb-2">
            Message
          </h2>
          <div className="whitespace-pre-wrap text-sm text-[var(--color-text)] bg-[var(--color-surface)] p-4 rounded-md border border-[var(--color-border)] min-h-[4rem]">
            {application.message || "[No message provided]"}
          </div>
        </div>
      </div>

      {/* Review & Status Section */}
      <div className="bg-[var(--color-card)] border border-[var(--color-border)] p-6 rounded-md">
        <h2 className="text-sm font-semibold text-[var(--color-text)] mb-4">
          Application review
        </h2>
        <ApplicationStatusForm
          applicationId={application.id}
          initialStatus={application.status}
        />
      </div>
    </main>
  );
}
