"use server";

import { db } from "@/lib/db";
import {
  validateApplication,
  isRateLimited,
} from "@/modules/careers";

export async function submitApplication(
  formData: FormData
): Promise<{ success: boolean; message?: string; error?: string }> {
  // Check honeypot field "website" FIRST, before any other validation
  const website = formData.get("website")?.toString().trim();
  if (website && website.length > 0) {
    return {
      success: true,
      message: "Thank you. We have received your details.",
    };
  }

  const rawLanguages = formData.getAll("languages");
  const languages =
    rawLanguages.length > 0
      ? rawLanguages.map((l) => l.toString())
      : formData.get("languages")
      ? [formData.get("languages")!.toString()]
      : [];

  const raw = {
    name: formData.get("name")?.toString() ?? "",
    email: formData.get("email")?.toString() ?? "",
    phone: formData.get("phone")?.toString() || undefined,
    role: formData.get("role")?.toString() ?? "",
    registration: formData.get("registration")?.toString() || undefined,
    experience: formData.get("experience")?.toString() ?? "",
    languages,
    message: formData.get("message")?.toString() || undefined,
    website: formData.get("website")?.toString() || undefined,
  };

  const validation = validateApplication(raw);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error,
    };
  }

  // Honeypot: if filled, return success silently without saving
  if (validation.isHoneypot) {
    return {
      success: true,
      message: "Thank you. We have received your details.",
    };
  }

  const { data } = validation;

  // Rate limit without new dependencies:
  // Stopgap: at most 3 applications per email per 24 hours and at most 20 applications in total per hour.
  // A real IP-based limiter comes before public launch.
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

  const [emailCount24h, totalCount1h] = await Promise.all([
    db.careerApplication.count({
      where: {
        email: data.email.toLowerCase(),
        createdAt: { gte: oneDayAgo },
      },
    }),
    db.careerApplication.count({
      where: {
        createdAt: { gte: oneHourAgo },
      },
    }),
  ]);

  if (isRateLimited({ emailCount24h, totalCount1h })) {
    return {
      success: false,
      error: "Please try again later.",
    };
  }

  // Save with status SUBMITTED, resumeUrl null (no uploads). No AuditLog row.
  // Never reveal whether an email applied before. Never store IP. Do not send any email.
  await db.careerApplication.create({
    data: {
      applicantName: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      professionalType: data.role,
      rciNumber: data.registration,
      yearsOfExperience: data.experience,
      languages: data.languages,
      message: data.message,
      status: "SUBMITTED",
      resumeUrl: null,
    },
  });

  return {
    success: true,
    message: "Thank you. We have received your details.",
  };
}
