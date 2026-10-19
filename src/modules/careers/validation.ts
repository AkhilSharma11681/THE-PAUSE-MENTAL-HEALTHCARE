import { z } from "zod";
import type { ClinicianType, Language, ApplicationStatus } from "@prisma/client";

export type { ClinicianType, Language, ApplicationStatus };

export interface ValidatedApplicationData {
  name: string;
  email: string;
  phone: string | null;
  role: ClinicianType;
  registration: string | null;
  experience: number;
  languages: Language[];
  message: string | null;
}

export type ValidateApplicationResult =
  | {
      success: true;
      isHoneypot: true;
      honeypot: true;
    }
  | {
      success: true;
      isHoneypot: false;
      honeypot: false;
      data: ValidatedApplicationData;
    }
  | {
      success: false;
      isHoneypot: false;
      honeypot: false;
      error: string;
      errors?: Record<string, string>;
    };

export const ROLE_VALUES = [
  "COUNSELOR",
  "PSYCHOLOGIST",
  "CHILD_PSYCHOLOGIST",
  "PSYCHIATRIST",
] as const;

export const LANGUAGE_VALUES = [
  "EN",
  "HI",
  "PA",
  "TA",
  "BN",
  "OTHER",
] as const;

const ROLE_MAP: Record<string, (typeof ROLE_VALUES)[number]> = {
  COUNSELOR: "COUNSELOR",
  PSYCHOLOGIST: "PSYCHOLOGIST",
  CHILD_PSYCHOLOGIST: "CHILD_PSYCHOLOGIST",
  PSYCHIATRIST: "PSYCHIATRIST",
  Counsellor: "COUNSELOR",
  Counselor: "COUNSELOR",
  Psychologist: "PSYCHOLOGIST",
  "Child psychologist": "CHILD_PSYCHOLOGIST",
  Psychiatrist: "PSYCHIATRIST",
};

const LANGUAGE_MAP: Record<string, (typeof LANGUAGE_VALUES)[number]> = {
  EN: "EN",
  HI: "HI",
  PA: "PA",
  TA: "TA",
  BN: "BN",
  OTHER: "OTHER",
  English: "EN",
  Hindi: "HI",
  Punjabi: "PA",
  Tamil: "TA",
  Bengali: "BN",
  Other: "OTHER",
};

export const applicationSchema = z
  .object({
    name: z
      .string({ required_error: "Full name is required" })
      .trim()
      .min(1, "Full name is required")
      .max(100, "Full name must be at most 100 characters"),
    email: z
      .string({ required_error: "Email is required" })
      .trim()
      .max(254, "Email must be at most 254 characters")
      .email("Please provide a valid email address"),
    phone: z
      .string()
      .trim()
      .max(20, "Phone number must be at most 20 characters")
      .optional()
      .nullable()
      .or(z.literal("")),
    role: z.preprocess(
      (val) => (typeof val === "string" ? ROLE_MAP[val] ?? val : val),
      z.enum(ROLE_VALUES, {
        required_error: "Role is required",
        invalid_type_error: "Invalid role selected",
      })
    ),
    registration: z
      .string()
      .trim()
      .max(50, "Registration number must be at most 50 characters")
      .optional()
      .nullable()
      .or(z.literal("")),
    experience: z.preprocess(
      (val) => (typeof val === "string" && val.trim() !== "" ? Number(val) : val),
      z
        .number({ required_error: "Years of experience is required" })
        .int("Years of experience must be a whole number")
        .min(0, "Years of experience must be between 0 and 60")
        .max(60, "Years of experience must be between 0 and 60")
    ),
    languages: z.preprocess(
      (val) =>
        Array.isArray(val)
          ? val.map((item) => (typeof item === "string" ? LANGUAGE_MAP[item] ?? item : item))
          : val,
      z
        .array(z.enum(LANGUAGE_VALUES))
        .min(1, "Select at least one language")
        .max(6, "At most 6 languages allowed")
    ),
    message: z
      .string()
      .trim()
      .max(1000, "Message must be at most 1000 characters")
      .optional()
      .nullable()
      .or(z.literal("")),
    website: z
      .string()
      .trim()
      .optional()
      .nullable()
      .or(z.literal("")),
  })
  .strict();

export function validateApplication(raw: unknown): ValidateApplicationResult {
  // Check honeypot field "website" FIRST, before any other validation
  if (typeof raw === "object" && raw !== null && "website" in raw) {
    const rawWebsite = (raw as Record<string, unknown>).website;
    if (
      rawWebsite !== undefined &&
      rawWebsite !== null &&
      String(rawWebsite).trim().length > 0
    ) {
      return {
        success: true,
        isHoneypot: true,
        honeypot: true,
      };
    }
  }

  const result = applicationSchema.safeParse(raw);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const errorMessage = firstIssue ? firstIssue.message : "Invalid application data.";
    return {
      success: false,
      isHoneypot: false,
      honeypot: false,
      error: errorMessage,
    };
  }

  const data = result.data;

  // Secondary check if website passed schema
  if (data.website && data.website.trim().length > 0) {
    return {
      success: true,
      isHoneypot: true,
      honeypot: true,
    };
  }

  return {
    success: true,
    isHoneypot: false,
    honeypot: false,
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone && data.phone.trim().length > 0 ? data.phone.trim() : null,
      role: data.role,
      registration:
        data.registration && data.registration.trim().length > 0
          ? data.registration.trim()
          : null,
      experience: data.experience,
      languages: data.languages,
      message: data.message && data.message.trim().length > 0 ? data.message.trim() : null,
    },
  };
}
