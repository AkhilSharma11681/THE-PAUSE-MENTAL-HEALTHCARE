import type { en } from "./en";

export type Locale = "en" | "hi";
export const LOCALES = ["en", "hi"] as const;
export type Dictionary = typeof en;
