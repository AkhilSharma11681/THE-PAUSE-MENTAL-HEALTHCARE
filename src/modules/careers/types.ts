import { ClinicianType, Language, ApplicationStatus } from "@prisma/client";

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
