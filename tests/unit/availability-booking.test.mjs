import test from "node:test";
import assert from "node:assert/strict";
import { generateSlots, rulesOverlap } from "../../src/modules/availability/slots.ts";
import { isAdult } from "../../src/modules/patients/age.ts";

const IST_OFFSET_MS = 330 * 60 * 1000;

function makeIstDate(year, month, day, hour = 0, minute = 0) {
  // Construct UTC timestamp corresponding to that exact IST date & time
  const utcMillis = Date.UTC(year, month - 1, day, hour, minute) - IST_OFFSET_MS;
  return new Date(utcMillis);
}

test("Unit tests for generateSlots", async (t) => {
  // Base setup: Now is Monday 2026-10-19 09:00 IST
  const baseNow = makeIstDate(2026, 10, 19, 9, 0);

  await t.test("normal day: weekday rule generates expected slots in UTC", () => {
    // Monday is dayOfWeek 1
    const rules = [
      { dayOfWeek: 1, startMinute: 600, endMinute: 720 }, // 10:00 to 12:00 IST (120 mins)
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 30,
      now: baseNow, // 09:00 IST, minLead = 0 for this test
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    // Expect 4 slots: 10:00-10:30, 10:30-11:00, 11:00-11:30, 11:30-12:00
    assert.equal(slots.length, 4);
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 10, 0).getTime());
    assert.equal(slots[0].endsAt.getTime(), makeIstDate(2026, 10, 19, 10, 30).getTime());
    assert.equal(slots[3].startsAt.getTime(), makeIstDate(2026, 10, 19, 11, 30).getTime());
    assert.equal(slots[3].endsAt.getTime(), makeIstDate(2026, 10, 19, 12, 0).getTime());
  });

  await t.test("22:00-00:00: midnight-ending rule spans 120 minutes", () => {
    // 22:00 is 1320, 00:00 is 0
    const rules = [
      { dayOfWeek: 1, startMinute: 1320, endMinute: 0 },
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    assert.equal(slots.length, 2);
    // Slot 1: 22:00 to 23:00 on Monday
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 22, 0).getTime());
    assert.equal(slots[0].endsAt.getTime(), makeIstDate(2026, 10, 19, 23, 0).getTime());
    // Slot 2: 23:00 to 00:00 (start of Tuesday)
    assert.equal(slots[1].startsAt.getTime(), makeIstDate(2026, 10, 19, 23, 0).getTime());
    assert.equal(slots[1].endsAt.getTime(), makeIstDate(2026, 10, 20, 0, 0).getTime());
  });

  await t.test("23:00-02:00: midnight-crossing rule and a 01:00 slot", () => {
    // 23:00 is 1380, 02:00 is 120 (spans 180 minutes)
    const rules = [
      { dayOfWeek: 1, startMinute: 1380, endMinute: 120 },
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    assert.equal(slots.length, 3);
    // 23:00 - 00:00
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 23, 0).getTime());
    // 00:00 - 01:00
    assert.equal(slots[1].startsAt.getTime(), makeIstDate(2026, 10, 20, 0, 0).getTime());
    // 01:00 - 02:00 (the 01:00 slot!)
    assert.equal(slots[2].startsAt.getTime(), makeIstDate(2026, 10, 20, 1, 0).getTime());
    assert.equal(slots[2].endsAt.getTime(), makeIstDate(2026, 10, 20, 2, 0).getTime());
  });

  await t.test("Sunday = 0: rule on Sunday generates slots", () => {
    // Sunday 2026-10-25 is dayOfWeek 0
    const nowSunday = makeIstDate(2026, 10, 25, 8, 0);
    const rules = [
      { dayOfWeek: 0, startMinute: 540, endMinute: 660 }, // 09:00 to 11:00 IST
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: nowSunday,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    assert.equal(slots.length, 2);
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 25, 9, 0).getTime());
    assert.equal(slots[1].startsAt.getTime(), makeIstDate(2026, 10, 25, 10, 0).getTime());
  });

  await t.test("exception block: isAvailable = false removes overlapping slots", () => {
    const rules = [
      { dayOfWeek: 1, startMinute: 600, endMinute: 780 }, // 10:00 to 13:00 (3 slots of 60 mins: 10-11, 11-12, 12-13)
    ];
    const exceptions = [
      {
        startsAt: makeIstDate(2026, 10, 19, 11, 0),
        endsAt: makeIstDate(2026, 10, 19, 12, 0),
        isAvailable: false,
      },
    ];
    const slots = generateSlots({
      rules,
      exceptions,
      busy: [],
      durationMinutes: 60,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    // 11:00-12:00 should be removed; 10:00-11:00 and 12:00-13:00 remain
    assert.equal(slots.length, 2);
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 10, 0).getTime());
    assert.equal(slots[1].startsAt.getTime(), makeIstDate(2026, 10, 19, 12, 0).getTime());
  });

  await t.test("exception extra window: isAvailable = true adds extra window", () => {
    // No regular rules
    const exceptions = [
      {
        startsAt: makeIstDate(2026, 10, 19, 14, 0),
        endsAt: makeIstDate(2026, 10, 19, 16, 0),
        isAvailable: true,
      },
    ];
    const slots = generateSlots({
      rules: [],
      exceptions,
      busy: [],
      durationMinutes: 60,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    assert.equal(slots.length, 2);
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 14, 0).getTime());
    assert.equal(slots[1].startsAt.getTime(), makeIstDate(2026, 10, 19, 15, 0).getTime());
  });

  await t.test("busy confirmed: CONFIRMED appointment removes overlapping slot", () => {
    const rules = [
      { dayOfWeek: 1, startMinute: 600, endMinute: 720 }, // 10:00 to 12:00 (10:00, 10:30, 11:00, 11:30)
    ];
    const busy = [
      {
        startsAt: makeIstDate(2026, 10, 19, 10, 30),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "CONFIRMED",
        holdExpiresAt: null,
      },
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy,
      durationMinutes: 30,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    assert.equal(slots.length, 3);
    assert.equal(slots.some((s) => s.startsAt.getTime() === makeIstDate(2026, 10, 19, 10, 30).getTime()), false);
  });

  await t.test("busy expired hold vs active hold", () => {
    const rules = [
      { dayOfWeek: 1, startMinute: 600, endMinute: 720 }, // 10:00, 10:30, 11:00, 11:30
    ];
    const busy = [
      // Expired hold at 10:00-10:30 (holdExpiresAt before now) -> should NOT be blocked
      {
        startsAt: makeIstDate(2026, 10, 19, 10, 0),
        endsAt: makeIstDate(2026, 10, 19, 10, 30),
        status: "PENDING_PAYMENT",
        holdExpiresAt: makeIstDate(2026, 10, 19, 8, 30), // expired 30 mins ago
      },
      // Active hold at 10:30-11:00 (holdExpiresAt in future) -> should be blocked
      {
        startsAt: makeIstDate(2026, 10, 19, 10, 30),
        endsAt: makeIstDate(2026, 10, 19, 11, 0),
        status: "PENDING_PAYMENT",
        holdExpiresAt: makeIstDate(2026, 10, 19, 9, 30), // active (in future relative to baseNow 09:00)
      },
    ];

    const slots = generateSlots({
      rules,
      exceptions: [],
      busy,
      durationMinutes: 30,
      now: baseNow, // 09:00 IST
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    // 10:00 slot is kept (hold expired)
    assert.equal(slots.some((s) => s.startsAt.getTime() === makeIstDate(2026, 10, 19, 10, 0).getTime()), true);
    // 10:30 slot is removed (hold active)
    assert.equal(slots.some((s) => s.startsAt.getTime() === makeIstDate(2026, 10, 19, 10, 30).getTime()), false);
  });

  await t.test("lead time cut: drops slots starting before now + minLeadMinutes", () => {
    // now = 09:00 IST, minLead = 120 minutes -> slots starting before 11:00 IST dropped
    const rules = [
      { dayOfWeek: 1, startMinute: 540, endMinute: 780 }, // 09:00 to 13:00 (slots: 09:00, 10:00, 11:00, 12:00)
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: baseNow, // 09:00 IST
      daysAhead: 1,
      minLeadMinutes: 120, // 2 hours lead time
    });

    // 09:00 and 10:00 dropped; 11:00 and 12:00 kept
    assert.equal(slots.length, 2);
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 11, 0).getTime());
    assert.equal(slots[1].startsAt.getTime(), makeIstDate(2026, 10, 19, 12, 0).getTime());
  });

  await t.test("duration that does not divide window: slot kept only if it fits fully", () => {
    // Window: 50 minutes (10:00 to 10:50, minute 600 to 650). Duration: 30 mins
    const rules = [
      { dayOfWeek: 1, startMinute: 600, endMinute: 650 },
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 30,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    // 10:00 to 10:30 fits (ends at 10:30 <= 10:50).
    // 10:30 to 11:00 does not fit (ends at 11:00 > 10:50).
    assert.equal(slots.length, 1);
    assert.equal(slots[0].startsAt.getTime(), makeIstDate(2026, 10, 19, 10, 0).getTime());
    assert.equal(slots[0].endsAt.getTime(), makeIstDate(2026, 10, 19, 10, 30).getTime());
  });

  await t.test("slot exactly fitting the window end", () => {
    // Window: 60 minutes (10:00 to 11:00). Duration: 30 mins
    const rules = [
      { dayOfWeek: 1, startMinute: 600, endMinute: 660 },
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 30,
      now: baseNow,
      daysAhead: 1,
      minLeadMinutes: 0,
    });

    assert.equal(slots.length, 2);
    assert.equal(slots[1].endsAt.getTime(), makeIstDate(2026, 10, 19, 11, 0).getTime());
  });

  await t.test("now just before and after midnight IST", () => {
    const rules = [
      { dayOfWeek: 2, startMinute: 60, endMinute: 120 }, // Tuesday 01:00 to 02:00 IST
    ];

    // Case 1: now at 23:55 IST Monday 2026-10-19
    const nowBeforeMidnight = makeIstDate(2026, 10, 19, 23, 55);
    const slots1 = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: nowBeforeMidnight,
      daysAhead: 1,
      minLeadMinutes: 0,
    });
    // Tuesday 01:00 is within 1 day ahead
    assert.equal(slots1.length, 1);
    assert.equal(slots1[0].startsAt.getTime(), makeIstDate(2026, 10, 20, 1, 0).getTime());

    // Case 2: now at 00:05 IST Tuesday 2026-10-20
    const nowAfterMidnight = makeIstDate(2026, 10, 20, 0, 5);
    const slots2 = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: nowAfterMidnight,
      daysAhead: 1,
      minLeadMinutes: 0,
    });
    assert.equal(slots2.length, 1);
    assert.equal(slots2[0].startsAt.getTime(), makeIstDate(2026, 10, 20, 1, 0).getTime());
  });
  await t.test("Saturday 23:00-02:00 rule produces a slot on Sunday 01:00 IST", () => {
    // Saturday 2026-10-24 is dayOfWeek 6.
    const nowSaturday = makeIstDate(2026, 10, 24, 12, 0);
    const rules = [
      { dayOfWeek: 6, startMinute: 1380, endMinute: 120 }, // 23:00 to 02:00 (spans into Sunday)
    ];
    const slots = generateSlots({
      rules,
      exceptions: [],
      busy: [],
      durationMinutes: 60,
      now: nowSaturday,
      daysAhead: 2,
      minLeadMinutes: 0,
    });

    // Verify slot at Sunday 2026-10-25 01:00 IST exists
    const expectedSunday1AmMs = makeIstDate(2026, 10, 25, 1, 0).getTime();
    const foundSlot = slots.find((s) => s.startsAt.getTime() === expectedSunday1AmMs);
    assert.ok(foundSlot, "Must produce a slot on Sunday 01:00 IST");
    assert.equal(foundSlot.endsAt.getTime(), makeIstDate(2026, 10, 25, 2, 0).getTime());
  });
});

test("Unit tests for rulesOverlap", async (t) => {
  await t.test("Saturday 23:00-02:00 vs Sunday 01:00-03:00 (must overlap)", () => {
    // Saturday (6) 23:00 (1380) to Sunday 02:00 (120)
    const rSat = { dayOfWeek: 6, startMinute: 1380, endMinute: 120 };
    // Sunday (0) 01:00 (60) to 03:00 (180) -> overlaps from 01:00 to 02:00 on Sunday
    const rSun = { dayOfWeek: 0, startMinute: 60, endMinute: 180 };
    assert.equal(rulesOverlap(rSat, rSun), true);
  });

  await t.test("Saturday 23:00-02:00 vs Sunday 02:00-04:00 (must not overlap)", () => {
    // Saturday (6) 23:00 (1380) to Sunday 02:00 (120)
    const rSat = { dayOfWeek: 6, startMinute: 1380, endMinute: 120 };
    // Sunday (0) 02:00 (120) to 04:00 (240) -> touches at 02:00, no interval overlap
    const rSun = { dayOfWeek: 0, startMinute: 120, endMinute: 240 };
    assert.equal(rulesOverlap(rSat, rSun), false);
  });

  await t.test("normal non-overlapping rules on same day", () => {
    const r1 = { dayOfWeek: 1, startMinute: 600, endMinute: 720 }; // 10:00 to 12:00
    const r2 = { dayOfWeek: 1, startMinute: 720, endMinute: 840 }; // 12:00 to 14:00 (adjacent)
    assert.equal(rulesOverlap(r1, r2), false);
  });

  await t.test("overlapping rules on same day", () => {
    const r1 = { dayOfWeek: 1, startMinute: 600, endMinute: 720 }; // 10:00 to 12:00
    const r2 = { dayOfWeek: 1, startMinute: 660, endMinute: 780 }; // 11:00 to 13:00
    assert.equal(rulesOverlap(r1, r2), true);
  });

  await t.test("midnight-crossing rule overlapping next day rule", () => {
    // Rule 1: Monday (1) 23:00 (1380) to Tuesday 02:00 (120)
    const r1 = { dayOfWeek: 1, startMinute: 1380, endMinute: 120 };
    // Rule 2: Tuesday (2) 01:00 (60) to 03:00 (180) -> overlaps from 01:00 to 02:00
    const r2 = { dayOfWeek: 2, startMinute: 60, endMinute: 180 };
    assert.equal(rulesOverlap(r1, r2), true);
  });

  await t.test("midnight-crossing rule NOT overlapping next day rule", () => {
    // Rule 1: Monday (1) 23:00 (1380) to Tuesday 01:00 (60)
    const r1 = { dayOfWeek: 1, startMinute: 1380, endMinute: 60 };
    // Rule 2: Tuesday (2) 02:00 (120) to 04:00 (240) -> no overlap
    const r2 = { dayOfWeek: 2, startMinute: 120, endMinute: 240 };
    assert.equal(rulesOverlap(r1, r2), false);
  });

  await t.test("rules on different non-adjacent days", () => {
    const r1 = { dayOfWeek: 1, startMinute: 600, endMinute: 720 };
    const r2 = { dayOfWeek: 3, startMinute: 600, endMinute: 720 };
    assert.equal(rulesOverlap(r1, r2), false);
  });
});

test("Unit tests for isAdult", async (t) => {
  const now = makeIstDate(2026, 10, 18, 12, 0);

  await t.test("birthday at 00:30 IST (DOB stored as that IST date) on the exact day", () => {
    // Born 18 October 2008 at 00:30 IST. Stored as that IST calendar date or UTC equivalent.
    const dobIstMidnight = new Date("2008-10-18T00:00:00.000Z"); // UTC midnight of that IST calendar date
    const dob0030Ist = makeIstDate(2008, 10, 18, 0, 30); // Exact 00:30 IST timestamp

    // On the exact 18th birthday in IST (e.g. 00:30 IST or 12:00 IST on 18 Oct 2026)
    const nowExactDayAt0030 = makeIstDate(2026, 10, 18, 0, 30);
    const nowExactDayAt1200 = makeIstDate(2026, 10, 18, 12, 0);

    assert.equal(isAdult(dobIstMidnight, nowExactDayAt0030), true);
    assert.equal(isAdult(dobIstMidnight, nowExactDayAt1200), true);
    assert.equal(isAdult(dob0030Ist, nowExactDayAt0030), true);
    assert.equal(isAdult(dob0030Ist, nowExactDayAt1200), true);

    // One day before (17 October 2026 23:59 IST) -> must be false
    const nowDayBefore = makeIstDate(2026, 10, 17, 23, 59);
    assert.equal(isAdult(dobIstMidnight, nowDayBefore), false);
    assert.equal(isAdult(dob0030Ist, nowDayBefore), false);
  });

  await t.test("adult on the exact 18th birthday", () => {
    const dobExact18 = makeIstDate(2008, 10, 18, 0, 0);
    assert.equal(isAdult(dobExact18, now), true);
  });

  await t.test("one day before 18th birthday is NOT an adult", () => {
    const dobDayBefore = makeIstDate(2008, 10, 19, 0, 0);
    assert.equal(isAdult(dobDayBefore, now), false);
  });

  await t.test("one day after 18th birthday is an adult", () => {
    const dobDayAfter = makeIstDate(2008, 10, 17, 0, 0);
    assert.equal(isAdult(dobDayAfter, now), true);
  });

  await t.test("well under 18", () => {
    const dobYoung = makeIstDate(2015, 5, 1, 0, 0);
    assert.equal(isAdult(dobYoung, now), false);
  });

  await t.test("well over 18", () => {
    const dobOld = makeIstDate(1990, 1, 1, 0, 0);
    assert.equal(isAdult(dobOld, now), true);
  });

  await t.test("adult check across midnight boundary in UTC vs IST", () => {
    // 2008-10-18 01:00 IST is 2008-10-17 19:30 UTC.
    // In IST calendar date, this is 18 October 2008.
    const dobIst = new Date("2008-10-17T19:30:00.000Z");
    assert.equal(isAdult(dobIst, now), true);

    // 2008-10-19 01:00 IST is 2008-10-18 19:30 UTC.
    // In IST calendar date, this is 19 October 2008 (one day before 18th birthday on 2026-10-18).
    const dobUnder = new Date("2008-10-18T19:30:00.000Z");
    assert.equal(isAdult(dobUnder, now), false);
  });
});
