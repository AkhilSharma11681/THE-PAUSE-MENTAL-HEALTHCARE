import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/modules/auth";
import {
  canTransition,
  formatClinicianType,
  formatVerificationStatus,
} from "@/modules/clinicians";
import { ClinicianDetailClient } from "./ClinicianDetailClient";

interface ClinicianDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ClinicianDetailPage({
  params,
}: ClinicianDetailPageProps) {
  await requireRole(["ADMIN"]);
  const { id } = await params;

  const profile = await db.clinicianProfile.findUnique({
    where: { id, deletedAt: null },
    select: {
      id: true,
      type: true,
      verificationStatus: true,
      rciNumber: true,
      registrationBody: true,
      registrationNumber: true,
      verifiedAt: true,
      verifiedByAdmin: {
        select: {
          name: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
          isActive: true,
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const canVerify = canTransition(profile, "VERIFY");
  const canSuspend = canTransition(profile, "SUSPEND");
  const canReject = canTransition(profile, "REJECT");
  const canReactivate = canTransition(profile, "REACTIVATE");

  return (
    <main
      id="main-content"
      className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6"
    >
      <div>
        <Link
          href="/admin"
          className="text-sm font-medium text-[var(--color-primary)] hover:underline inline-flex items-center min-h-[44px]"
        >
          ← Back to Clinicians
        </Link>
      </div>

      <div className="border-b border-[var(--color-border)] pb-4">
        <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold">
          {profile.user.name}
        </h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          {formatClinicianType(profile.type)} · Status:{" "}
          {formatVerificationStatus(profile.verificationStatus)}
        </p>
        {profile.verifiedAt && profile.verifiedByAdmin && (
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Verified on {new Date(profile.verifiedAt).toLocaleDateString()} by{" "}
            {profile.verifiedByAdmin.name}
          </p>
        )}
      </div>

      <ClinicianDetailClient
        profileId={profile.id}
        type={profile.type}
        status={profile.verificationStatus}
        initialRciNumber={profile.rciNumber ?? ""}
        initialRegistrationBody={profile.registrationBody ?? ""}
        initialRegistrationNumber={profile.registrationNumber ?? ""}
        canVerify={canVerify}
        canSuspend={canSuspend}
        canReject={canReject}
        canReactivate={canReactivate}
      />
    </main>
  );
}
