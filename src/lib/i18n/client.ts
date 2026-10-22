export type ClientStrings<T> = {
  [K in keyof T as T[K] extends string ? K : never]: T[K];
};

export function stringsOnly<T extends Record<string, unknown>>(
  group: T
): ClientStrings<T> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(group)) {
    if (typeof value === "string") {
      result[key] = value;
    }
  }
  return result as ClientStrings<T>;
}
