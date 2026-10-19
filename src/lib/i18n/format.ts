import type { Dictionary } from "./types";

const IST_OFFSET_MS = 330 * 60 * 1000;

export function getIstDateInfo(
  date: Date,
  dict: Dictionary
): { dateKey: string; displayDate: string } {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(istDate.getUTCDate()).padStart(2, "0");
  const dateKey = `${year}-${month}-${day}`;

  const dayOfWeek = istDate.getUTCDay();
  const monthIndex = istDate.getUTCMonth();
  const displayDate = `${dict.dates.weekdays.long[dayOfWeek]}, ${istDate.getUTCDate()} ${dict.dates.months.long[monthIndex]} ${year}`;

  return { dateKey, displayDate };
}

export function formatIstTime(date: Date, dict: Dictionary): string {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  let hours = istDate.getUTCHours();
  const minutes = String(istDate.getUTCMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? dict.dates.pm : dict.dates.am;
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm} ${dict.dates.timeSuffix}`;
}

export function formatIstDateTime(date: Date, dict: Dictionary): string {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  const year = istDate.getUTCFullYear();
  const monthIndex = istDate.getUTCMonth();
  const day = istDate.getUTCDate();
  let hours = istDate.getUTCHours();
  const minutes = String(istDate.getUTCMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? dict.dates.pm : dict.dates.am;
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day} ${dict.dates.months.short[monthIndex]} ${year}, ${hours}:${minutes} ${ampm} ${dict.dates.timeSuffix}`;
}

export function formatIstTimeOnly(date: Date, dict: Dictionary): string {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  let hours = istDate.getUTCHours();
  const minutes = String(istDate.getUTCMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? dict.dates.pm : dict.dates.am;
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
}

export function formatIstDate(date: Date, dict: Dictionary): string {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  const year = istDate.getUTCFullYear();
  const monthIndex = istDate.getUTCMonth();
  const day = istDate.getUTCDate();
  const dayOfWeek = istDate.getUTCDay();
  return `${dict.dates.weekdays.long[dayOfWeek]}, ${day} ${dict.dates.months.long[monthIndex]} ${year}`;
}
