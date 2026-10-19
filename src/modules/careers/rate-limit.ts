export const MAX_APPLICATIONS_PER_EMAIL_24H = 3;
export const MAX_APPLICATIONS_TOTAL_1H = 20;

export interface RateLimitCounts {
  emailCount24h?: number;
  emailLast24Hours?: number;
  emailCount?: number;
  email?: number;
  totalCount1h?: number;
  totalLastHour?: number;
  totalCount?: number;
  total?: number;
}

/**
 * Pure function to determine if application submission is rate-limited.
 *
 * Limits:
 * - At most 3 applications per email per 24 hours (>= 3 is rate limited).
 * - At most 20 applications in total per hour (>= 20 is rate limited).
 */
export function isRateLimited(counts: RateLimitCounts): boolean {
  const emailCount =
    counts.emailCount24h ??
    counts.emailLast24Hours ??
    counts.emailCount ??
    counts.email ??
    0;

  const totalCount =
    counts.totalCount1h ??
    counts.totalLastHour ??
    counts.totalCount ??
    counts.total ??
    0;

  return (
    emailCount >= MAX_APPLICATIONS_PER_EMAIL_24H ||
    totalCount >= MAX_APPLICATIONS_TOTAL_1H
  );
}
