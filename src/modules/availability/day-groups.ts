// Fixed UTC+5:30 offset for Indian Standard Time (no daylight saving time)
export const IST_OFFSET_MINUTES = 330;
export const IST_OFFSET_MS = IST_OFFSET_MINUTES * 60 * 1000;

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function getIstCalendarDate(date: Date): {
  year: number;
  month: number;
  day: number;
  dayNumber: number;
} {
  const istMs = date.getTime() + IST_OFFSET_MS;
  const d = new Date(istMs);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const day = d.getUTCDate();
  const dayNumber = Math.floor(Date.UTC(year, month, day) / 86400000);
  return { year, month, day, dayNumber };
}

export function formatIst(date: Date): string {
  const istMs = date.getTime() + IST_OFFSET_MS;
  const d = new Date(istMs);
  let hours = d.getUTCHours();
  const minutes = d.getUTCMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
}

export function formatIstDate(date: Date): string {
  const istMs = date.getTime() + IST_OFFSET_MS;
  const d = new Date(istMs);
  const dayName = DAYS[d.getUTCDay()];
  const dayNum = d.getUTCDate();
  const monthName = MONTHS[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

export function formatModeLabel(mode: string): string {
  switch (mode) {
    case "VIDEO":
      return "Online";
    case "IN_PERSON":
      return "At the clinic";
    case "AUDIO":
      return "Audio";
    case "CHAT":
      return "Chat";
    default:
      return mode;
  }
}

export function formatStatusLabel(status: string): string {
  switch (status) {
    case "CONFIRMED":
      return "Confirmed";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED_BY_PATIENT":
      return "Cancelled by patient";
    case "CANCELLED_BY_CLINICIAN":
      return "Cancelled by you";
    case "NO_SHOW":
      return "No-show";
    case "CANCELLED_BY_ADMIN":
      return "Cancelled by admin";
    case "PENDING_PAYMENT":
      return "Pending payment";
    case "EXPIRED":
      return "Expired";
    default:
      return status;
  }
}

export interface DayGroupedAppointments<T> {
  today: T[];
  upcoming: T[];
  past: T[];
}

export function groupByIstDay<T extends { startsAt: Date; status: string }>(
  appointments: T[],
  now: Date
): DayGroupedAppointments<T> {
  const nowIst = getIstCalendarDate(now);

  const today: T[] = [];
  const upcoming: T[] = [];
  const past: T[] = [];

  for (const appt of appointments) {
    const startsAtDate =
      appt.startsAt instanceof Date ? appt.startsAt : new Date(appt.startsAt);
    const apptIst = getIstCalendarDate(startsAtDate);

    const isConfirmedOrCompleted =
      appt.status === "CONFIRMED" || appt.status === "COMPLETED";

    // Cancelled ones and no-show appear only in past
    if (!isConfirmedOrCompleted) {
      past.push(appt);
      continue;
    }

    if (apptIst.dayNumber === nowIst.dayNumber) {
      today.push(appt);
    } else if (apptIst.dayNumber > nowIst.dayNumber) {
      upcoming.push(appt);
    } else {
      past.push(appt);
    }
  }

  // today and upcoming ascending
  today.sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );
  upcoming.sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );

  // past descending
  past.sort(
    (a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()
  );

  return { today, upcoming, past };
}

export interface PatientAppointmentInput {
  patientProfileId: string;
  startsAt: Date;
  status: string;
  patientProfile?: {
    id?: string;
    preferredName?: string | null;
    user?: {
      name?: string | null;
    } | null;
  } | null;
  patientName?: string | null;
}

export interface PatientSummary {
  patientProfileId: string;
  preferredName: string | null;
  name: string;
  sessionsCount: number;
  lastSessionDate: Date | null;
  nextSessionDate: Date | null;
  lastSession: string;
  nextSession: string;
}

export function summarizePatients(
  appointments: PatientAppointmentInput[],
  now: Date
): PatientSummary[] {
  const nowMs = now.getTime();
  const byPatient = new Map<
    string,
    {
      preferredName: string | null;
      name: string;
      patientProfileId: string;
      sessionsCount: number;
      lastSessionDate: Date | null;
      nextSessionDate: Date | null;
    }
  >();

  for (const appt of appointments) {
    const pid = appt.patientProfileId;
    const preferredName = appt.patientProfile?.preferredName ?? null;
    const patientName =
      preferredName ||
      appt.patientProfile?.user?.name ||
      appt.patientName ||
      "Unknown";

    let record = byPatient.get(pid);
    if (!record) {
      record = {
        preferredName,
        name: patientName,
        patientProfileId: pid,
        sessionsCount: 0,
        lastSessionDate: null,
        nextSessionDate: null,
      };
      byPatient.set(pid, record);
    } else {
      if (!record.preferredName && preferredName) {
        record.preferredName = preferredName;
      }
      if (record.name === "Unknown" && patientName !== "Unknown") {
        record.name = patientName;
      }
    }

    const startsAt =
      appt.startsAt instanceof Date ? appt.startsAt : new Date(appt.startsAt);
    const startsAtMs = startsAt.getTime();

    // Sessions count: count of CONFIRMED and COMPLETED only
    if (appt.status === "CONFIRMED" || appt.status === "COMPLETED") {
      record.sessionsCount += 1;
    }

    // Past session: startsAt <= now and (CONFIRMED or COMPLETED)
    if (
      startsAtMs <= nowMs &&
      (appt.status === "CONFIRMED" || appt.status === "COMPLETED")
    ) {
      if (!record.lastSessionDate || startsAtMs > record.lastSessionDate.getTime()) {
        record.lastSessionDate = startsAt;
      }
    }

    // Next session: startsAt > now and CONFIRMED
    if (startsAtMs > nowMs && appt.status === "CONFIRMED") {
      if (!record.nextSessionDate || startsAtMs < record.nextSessionDate.getTime()) {
        record.nextSessionDate = startsAt;
      }
    }
  }

  const summaries: PatientSummary[] = Array.from(byPatient.values()).map((r) => ({
    patientProfileId: r.patientProfileId,
    preferredName: r.preferredName,
    name: r.name,
    sessionsCount: r.sessionsCount,
    lastSessionDate: r.lastSessionDate,
    nextSessionDate: r.nextSessionDate,
    lastSession: r.lastSessionDate ? formatIstDate(r.lastSessionDate) : "None",
    nextSession: r.nextSessionDate ? formatIstDate(r.nextSessionDate) : "None",
  }));

  // Ordered by next session then name
  summaries.sort((a, b) => {
    if (a.nextSessionDate && b.nextSessionDate) {
      const diff = a.nextSessionDate.getTime() - b.nextSessionDate.getTime();
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    }
    if (a.nextSessionDate && !b.nextSessionDate) {
      return -1;
    }
    if (!a.nextSessionDate && b.nextSessionDate) {
      return 1;
    }
    return a.name.localeCompare(b.name);
  });

  return summaries;
}

export function canClinicianCancel(
  appointment: { startsAt: Date; status: string },
  now: Date
): boolean {
  if (appointment.status !== "CONFIRMED") {
    return false;
  }
  const startsAt =
    appointment.startsAt instanceof Date
      ? appointment.startsAt
      : new Date(appointment.startsAt);
  return startsAt.getTime() > now.getTime();
}

