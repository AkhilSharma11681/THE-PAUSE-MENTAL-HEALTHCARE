// IST is a fixed UTC+5:30 offset (330 minutes, India has no daylight saving time)
export const IST_OFFSET_MINUTES = 330;
export const IST_OFFSET_MS = IST_OFFSET_MINUTES * 60 * 1000;

export interface Slot {
  startsAt: Date;
  endsAt: Date;
}

export interface RuleSlotInput {
  dayOfWeek: number; // 0 = Sunday, ..., 6 = Saturday
  startMinute: number; // 0 to 1439
  endMinute: number; // 0 to 1439
  isActive?: boolean;
}

export interface ExceptionSlotInput {
  startsAt: Date;
  endsAt: Date;
  isAvailable: boolean;
}

export interface BusySlotInput {
  startsAt: Date;
  endsAt: Date;
  status: string;
  holdExpiresAt?: Date | null;
}

export interface GenerateSlotsParams {
  rules: RuleSlotInput[];
  exceptions?: ExceptionSlotInput[];
  busy?: BusySlotInput[];
  durationMinutes: number;
  now: Date;
  daysAhead: number;
  minLeadMinutes: number;
}

export interface AvailabilityRuleInput {
  dayOfWeek: number;
  startMinute: number;
  endMinute: number;
}

/**
 * Checks if two recurring rules for the same clinician overlap.
 * Uses weekly minute space [0, 10080) to account for rules crossing midnight.
 */
export function rulesOverlap(
  ruleA: AvailabilityRuleInput,
  ruleB: AvailabilityRuleInput
): boolean {
  function getRuleIntervals(rule: AvailabilityRuleInput): [number, number][] {
    const start = rule.dayOfWeek * 1440 + rule.startMinute;
    const duration =
      rule.endMinute > rule.startMinute
        ? rule.endMinute - rule.startMinute
        : 1440 - rule.startMinute + rule.endMinute;

    const end = start + duration;
    const TOTAL_WEEK_MINUTES = 7 * 1440; // 10080

    if (end <= TOTAL_WEEK_MINUTES) {
      return [[start, end]];
    }
    // Wraps past Saturday midnight into Sunday
    return [
      [start, TOTAL_WEEK_MINUTES],
      [0, end - TOTAL_WEEK_MINUTES],
    ];
  }

  const intervalsA = getRuleIntervals(ruleA);
  const intervalsB = getRuleIntervals(ruleB);

  for (const [aStart, aEnd] of intervalsA) {
    for (const [bStart, bEnd] of intervalsB) {
      // Half-open interval overlap [start, end)
      if (aStart < bEnd && bStart < aEnd) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Generates available slots for a clinician.
 * Computes all schedule mathematics in IST (UTC+5:30) and returns slots in UTC.
 */
export function generateSlots({
  rules,
  exceptions = [],
  busy = [],
  durationMinutes,
  now,
  daysAhead,
  minLeadMinutes,
}: GenerateSlotsParams): Slot[] {
  if (durationMinutes <= 0) {
    return [];
  }

  const durationMs = durationMinutes * 60 * 1000;
  const leadCutoffMs = now.getTime() + minLeadMinutes * 60 * 1000;

  // Active rules only
  const activeRules = rules.filter((r) => r.isActive !== false);

  // Convert `now` to IST calendar components
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);
  const startYear = istNow.getUTCFullYear();
  const startMonth = istNow.getUTCMonth();
  const startDay = istNow.getUTCDate();

  // Step 1: Collect base windows from active rules
  interface Window {
    startsAtMs: number;
    endsAtMs: number;
  }
  const windows: Window[] = [];

  for (let dayOffset = 0; dayOffset <= daysAhead; dayOffset++) {
    const targetIstDate = new Date(
      Date.UTC(startYear, startMonth, startDay + dayOffset)
    );
    const y = targetIstDate.getUTCFullYear();
    const m = targetIstDate.getUTCMonth();
    const d = targetIstDate.getUTCDate();
    const dow = targetIstDate.getUTCDay();

    for (const rule of activeRules) {
      if (rule.dayOfWeek === dow) {
        // Window starts on this IST calendar date
        const windowStartUtcMs =
          Date.UTC(y, m, d) + (rule.startMinute - IST_OFFSET_MINUTES) * 60 * 1000;
        const windowLengthMinutes =
          rule.endMinute > rule.startMinute
            ? rule.endMinute - rule.startMinute
            : 1440 - rule.startMinute + rule.endMinute;

        const windowEndUtcMs = windowStartUtcMs + windowLengthMinutes * 60 * 1000;
        windows.push({
          startsAtMs: windowStartUtcMs,
          endsAtMs: windowEndUtcMs,
        });
      }
    }
  }

  // Step 2: Add extra windows from isAvailable=true exceptions
  for (const exc of exceptions) {
    if (exc.isAvailable) {
      windows.push({
        startsAtMs: exc.startsAt.getTime(),
        endsAtMs: exc.endsAt.getTime(),
      });
    }
  }

  // Step 3: Generate candidate slots from all windows
  const candidateSlots: { startsAtMs: number; endsAtMs: number }[] = [];

  for (const win of windows) {
    let slotStartMs = win.startsAtMs;
    while (slotStartMs + durationMs <= win.endsAtMs) {
      candidateSlots.push({
        startsAtMs: slotStartMs,
        endsAtMs: slotStartMs + durationMs,
      });
      slotStartMs += durationMs;
    }
  }

  // Step 4: Exceptions with isAvailable=false
  const blockingExceptions = exceptions.filter((e) => !e.isAvailable);

  // Step 5: Filter busy appointments
  // busy = CONFIRMED, or PENDING_PAYMENT whose holdExpiresAt is in the future
  const nowMs = now.getTime();
  const activeBusy = busy.filter((b) => {
    if (b.status === "CONFIRMED") {
      return true;
    }
    if (
      b.status === "PENDING_PAYMENT" &&
      b.holdExpiresAt &&
      b.holdExpiresAt.getTime() > nowMs
    ) {
      return true;
    }
    return false;
  });

  // Step 6: Filter slots
  const validSlots: Slot[] = [];

  for (const slot of candidateSlots) {
    // Drop slots starting before now + minLeadMinutes
    if (slot.startsAtMs < leadCutoffMs) {
      continue;
    }

    // Check overlap with blocking exceptions
    let isBlockedByException = false;
    for (const exc of blockingExceptions) {
      const excStartMs = exc.startsAt.getTime();
      const excEndMs = exc.endsAt.getTime();
      if (slot.startsAtMs < excEndMs && excStartMs < slot.endsAtMs) {
        isBlockedByException = true;
        break;
      }
    }
    if (isBlockedByException) {
      continue;
    }

    // Check overlap with busy appointments
    let isBlockedByBusy = false;
    for (const b of activeBusy) {
      const bStartMs = b.startsAt.getTime();
      const bEndMs = b.endsAt.getTime();
      if (slot.startsAtMs < bEndMs && bStartMs < slot.endsAtMs) {
        isBlockedByBusy = true;
        break;
      }
    }
    if (isBlockedByBusy) {
      continue;
    }

    validSlots.push({
      startsAt: new Date(slot.startsAtMs),
      endsAt: new Date(slot.endsAtMs),
    });
  }

  // Step 7: De-duplicate by startsAt and sort ascending
  const uniqueMap = new Map<number, Slot>();
  for (const slot of validSlots) {
    const key = slot.startsAt.getTime();
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, slot);
    }
  }

  const result = Array.from(uniqueMap.values());
  result.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

  return result;
}
