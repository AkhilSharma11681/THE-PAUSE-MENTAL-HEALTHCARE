import { notFound } from "next/navigation";
import { requireRole } from "@/modules/auth";
import { questionIds } from "@/modules/assessments";
import { AssessmentForm } from "./AssessmentForm";

export const instant = false;

export default async function AssessmentsPage() {
  await requireRole(["PATIENT"]);
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main id="main-content" lang="en" className="max-w-xl mx-auto px-4 sm:px-6 py-12 w-full">
      <h1 className="font-heading text-2xl text-[var(--color-primary)] font-semibold mb-6">
        Check-in
      </h1>
      <AssessmentForm type="PHQ9" ids={questionIds("PHQ9")} />
      <AssessmentForm type="GAD7" ids={questionIds("GAD7")} />
    </main>
  );
}
