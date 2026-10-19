import test from "node:test";
import assert from "node:assert/strict";
import {
  formatIst,
  formatIstDate,
  formatModeLabel,
  formatStatusLabel,
  groupByIstDay,
  summarizePatients,
  canClinicianCancel,
} from "../../src/modules/availability/day-groups.ts";

test("Unit tests for formatIst and formatIstDate", async (t) => {
  await t.test("formatIst returns expected 12-hour IST time", () => {
    // 2026-10-19 22:00 IST = 2026-10-19 16:30 UTC
    const date1 = new Date("2026-10-19T16:30:00.000Z");
    assert.equal(formatIst(date1), "10:00 PM");

    // 2026-10-19 09:05 IST = 2026-10-19 03:35 UTC
    const date2 = new Date("2026-10-19T03:35:00.000Z");
    assert.equal(formatIst(date2), "9:05 AM");

    // 2026-10-19 00:00 IST (midnight) = 2026-10-18 18:30 UTC
    const date3 = new Date("2026-10-18T18:30:00.000Z");
    assert.equal(formatIst(date3), "12:00 AM");

    // 2026-10-19 12:00 IST (noon) = 2026-10-19 06:30 UTC
    const date4 = new Date("2026-10-19T06:30:00.000Z");
    assert.equal(formatIst(date4), "12:00 PM");
  });

  await t.test("formatIstDate returns Monday, 19 October 2026", () => {
    // 2026-10-19 10:00 IST = 2026-10-19 04:30 UTC
    const date = new Date("2026-10-19T04:30:00.000Z");
    assert.equal(formatIstDate(date), "Monday, 19 October 2026");
  });
});

test("Unit tests for label helpers", async (t) => {
  await t.test("formatModeLabel returns correct labels", () => {
    assert.equal(formatModeLabel("VIDEO"), "Online");
    assert.equal(formatModeLabel("IN_PERSON"), "At the clinic");
    assert.equal(formatModeLabel("AUDIO"), "Audio");
    assert.equal(formatModeLabel("CHAT"), "Chat");
    assert.equal(formatModeLabel("OTHER"), "OTHER");
  });

  await t.test("formatStatusLabel returns sentence case labels", () => {
    assert.equal(formatStatusLabel("CONFIRMED"), "Confirmed");
    assert.equal(formatStatusLabel("COMPLETED"), "Completed");
    assert.equal(formatStatusLabel("CANCELLED_BY_PATIENT"), "Cancelled by patient");
    assert.equal(formatStatusLabel("CANCELLED_BY_CLINICIAN"), "Cancelled by you");
    assert.equal(formatStatusLabel("NO_SHOW"), "No-show");
    assert.equal(formatStatusLabel("CANCELLED_BY_ADMIN"), "Cancelled by admin");
    assert.equal(formatStatusLabel("PENDING_PAYMENT"), "Pending payment");
  });
});

test("Table-driven unit tests for groupByIstDay", async (t) => {
  // Reference now: Monday, 19 October 2026 at 14:00 IST = 08:30 UTC
  const now = new Date("2026-10-19T08:30:00.000Z");

  const testCases = [
    {
      description: "appointment at 23:59 IST today",
      appt: {
        id: "appt-2359-today",
        startsAt: new Date("2026-10-19T18:29:00.000Z"), // 23:59 IST Oct 19
        status: "CONFIRMED",
      },
      expectedGroup: "today",
    },
    {
      description: "appointment at 00:00 IST tomorrow",
      appt: {
        id: "appt-0000-tomorrow",
        startsAt: new Date("2026-10-19T18:30:00.000Z"), // 00:00 IST Oct 20
        status: "CONFIRMED",
      },
      expectedGroup: "upcoming",
    },
    {
      description: "appointment just after midnight IST today (00:05 IST)",
      appt: {
        id: "appt-0005-today",
        startsAt: new Date("2026-10-18T18:35:00.000Z"), // 00:05 IST Oct 19
        status: "CONFIRMED",
      },
      expectedGroup: "today",
    },
    {
      description: "past completed appointment on yesterday IST",
      appt: {
        id: "appt-past-yesterday",
        startsAt: new Date("2026-10-18T05:30:00.000Z"), // 11:00 IST Oct 18
        status: "COMPLETED",
      },
      expectedGroup: "past",
    },
    {
      description: "future confirmed appointment next week",
      appt: {
        id: "appt-future-next-week",
        startsAt: new Date("2026-10-25T05:30:00.000Z"), // 11:00 IST Oct 25
        status: "CONFIRMED",
      },
      expectedGroup: "upcoming",
    },
    {
      description: "cancelled by patient today is excluded from today and appears in past",
      appt: {
        id: "appt-cancelled-today",
        startsAt: new Date("2026-10-19T10:30:00.000Z"), // 16:00 IST Oct 19
        status: "CANCELLED_BY_PATIENT",
      },
      expectedGroup: "past",
    },
    {
      description: "cancelled by clinician tomorrow is excluded from upcoming and appears in past",
      appt: {
        id: "appt-cancelled-tomorrow",
        startsAt: new Date("2026-10-20T05:30:00.000Z"), // 11:00 IST Oct 20
        status: "CANCELLED_BY_CLINICIAN",
      },
      expectedGroup: "past",
    },
    {
      description: "no-show on today is excluded from today and appears in past",
      appt: {
        id: "appt-noshow-today",
        startsAt: new Date("2026-10-19T06:30:00.000Z"), // 12:00 IST Oct 19
        status: "NO_SHOW",
      },
      expectedGroup: "past",
    },
  ];

  for (const tc of testCases) {
    await t.test(tc.description, () => {
      const result = groupByIstDay([tc.appt], now);
      if (tc.expectedGroup === "today") {
        assert.equal(result.today.length, 1);
        assert.equal(result.today[0].id, tc.appt.id);
        assert.equal(result.upcoming.length, 0);
        assert.equal(result.past.length, 0);
      } else if (tc.expectedGroup === "upcoming") {
        assert.equal(result.upcoming.length, 1);
        assert.equal(result.upcoming[0].id, tc.appt.id);
        assert.equal(result.today.length, 0);
        assert.equal(result.past.length, 0);
      } else {
        assert.equal(result.past.length, 1);
        assert.equal(result.past[0].id, tc.appt.id);
        assert.equal(result.today.length, 0);
        assert.equal(result.upcoming.length, 0);
      }
    });
  }

  await t.test("sorting: today and upcoming ascending, past descending", () => {
    const allAppts = [
      { id: "today-late", startsAt: new Date("2026-10-19T14:30:00.000Z"), status: "CONFIRMED" }, // 20:00 IST
      { id: "today-early", startsAt: new Date("2026-10-19T04:30:00.000Z"), status: "CONFIRMED" }, // 10:00 IST
      { id: "up-2", startsAt: new Date("2026-10-22T04:30:00.000Z"), status: "CONFIRMED" },
      { id: "up-1", startsAt: new Date("2026-10-20T04:30:00.000Z"), status: "CONFIRMED" },
      { id: "past-old", startsAt: new Date("2026-10-15T04:30:00.000Z"), status: "COMPLETED" },
      { id: "past-recent", startsAt: new Date("2026-10-18T04:30:00.000Z"), status: "COMPLETED" },
    ];

    const res = groupByIstDay(allAppts, now);

    assert.deepEqual(
      res.today.map((a) => a.id),
      ["today-early", "today-late"]
    );
    assert.deepEqual(
      res.upcoming.map((a) => a.id),
      ["up-1", "up-2"]
    );
    assert.deepEqual(
      res.past.map((a) => a.id),
      ["past-recent", "past-old"]
    );
  });
});

test("Unit tests for summarizePatients", async (t) => {
  const now = new Date("2026-10-19T08:30:00.000Z"); // Oct 19 14:00 IST

  await t.test("one patient two sessions (one past, one future)", () => {
    const appts = [
      {
        patientProfileId: "patient-1",
        patientName: "Aarav Sharma",
        startsAt: new Date("2026-10-15T04:30:00.000Z"), // Oct 15 10:00 IST (past)
        status: "COMPLETED",
      },
      {
        patientProfileId: "patient-1",
        patientName: "Aarav Sharma",
        startsAt: new Date("2026-10-21T04:30:00.000Z"), // Oct 21 10:00 IST (future)
        status: "CONFIRMED",
      },
    ];

    const summaries = summarizePatients(appts, now);
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].name, "Aarav Sharma");
    assert.equal(summaries[0].sessionsCount, 2);
    assert.equal(summaries[0].lastSession, "Thursday, 15 October 2026");
    assert.equal(summaries[0].nextSession, "Wednesday, 21 October 2026");
  });

  await t.test("past only: next session is None", () => {
    const appts = [
      {
        patientProfileId: "patient-past",
        patientName: "Priya Patel",
        startsAt: new Date("2026-10-10T04:30:00.000Z"),
        status: "COMPLETED",
      },
    ];

    const summaries = summarizePatients(appts, now);
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].name, "Priya Patel");
    assert.equal(summaries[0].sessionsCount, 1);
    assert.equal(summaries[0].lastSession, "Saturday, 10 October 2026");
    assert.equal(summaries[0].nextSession, "None");
  });

  await t.test("future only: last session is None", () => {
    const appts = [
      {
        patientProfileId: "patient-future",
        patientName: "Rohan Verma",
        startsAt: new Date("2026-10-22T04:30:00.000Z"),
        status: "CONFIRMED",
      },
    ];

    const summaries = summarizePatients(appts, now);
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].name, "Rohan Verma");
    assert.equal(summaries[0].sessionsCount, 1);
    assert.equal(summaries[0].lastSession, "None");
    assert.equal(summaries[0].nextSession, "Thursday, 22 October 2026");
  });

  await t.test("cancelled ignored in counts", () => {
    const appts = [
      {
        patientProfileId: "patient-cancelled",
        patientName: "Ananya Iyer",
        startsAt: new Date("2026-10-12T04:30:00.000Z"),
        status: "COMPLETED",
      },
      {
        patientProfileId: "patient-cancelled",
        patientName: "Ananya Iyer",
        startsAt: new Date("2026-10-14T04:30:00.000Z"),
        status: "CANCELLED_BY_PATIENT",
      },
      {
        patientProfileId: "patient-cancelled",
        patientName: "Ananya Iyer",
        startsAt: new Date("2026-10-23T04:30:00.000Z"),
        status: "CANCELLED_BY_CLINICIAN",
      },
    ];

    const summaries = summarizePatients(appts, now);
    assert.equal(summaries.length, 1);
    assert.equal(summaries[0].name, "Ananya Iyer");
    assert.equal(summaries[0].sessionsCount, 1);
    assert.equal(summaries[0].lastSession, "Monday, 12 October 2026");
    assert.equal(summaries[0].nextSession, "None");
  });

  await t.test("two patients sorted: ordered by next session then name", () => {
    const appts = [
      // Patient 1 has later next session (Oct 25)
      {
        patientProfileId: "p1",
        patientName: "Zara Khan",
        startsAt: new Date("2026-10-25T04:30:00.000Z"),
        status: "CONFIRMED",
      },
      // Patient 2 has earlier next session (Oct 20)
      {
        patientProfileId: "p2",
        patientName: "Arjun Nair",
        startsAt: new Date("2026-10-20T04:30:00.000Z"),
        status: "CONFIRMED",
      },
      // Patient 3 has no next session
      {
        patientProfileId: "p3",
        patientName: "Bhavna Joshi",
        startsAt: new Date("2026-10-10T04:30:00.000Z"),
        status: "COMPLETED",
      },
      // Patient 4 has no next session
      {
        patientProfileId: "p4",
        patientName: "Alok Gupta",
        startsAt: new Date("2026-10-10T04:30:00.000Z"),
        status: "COMPLETED",
      },
    ];

    const summaries = summarizePatients(appts, now);
    assert.deepEqual(
      summaries.map((s) => s.name),
      [
        "Arjun Nair", // Oct 20
        "Zara Khan", // Oct 25
        "Alok Gupta", // None, sorted alphabetically
        "Bhavna Joshi", // None, sorted alphabetically
      ]
    );
  });
});

test("Unit tests for canClinicianCancel", async (t) => {
  // Reference now: 2026-10-19 14:00 IST = 08:30 UTC
  const now = new Date("2026-10-19T08:30:00.000Z");

  await t.test("future confirmed returns true", () => {
    const futureConfirmed = {
      startsAt: new Date("2026-10-19T10:30:00.000Z"), // 16:00 IST (later today)
      status: "CONFIRMED",
    };
    assert.equal(canClinicianCancel(futureConfirmed, now), true);

    const futureConfirmedTomorrow = {
      startsAt: new Date("2026-10-20T05:30:00.000Z"),
      status: "CONFIRMED",
    };
    assert.equal(canClinicianCancel(futureConfirmedTomorrow, now), true);
  });

  await t.test("earlier today confirmed returns false", () => {
    const earlierTodayConfirmed = {
      startsAt: new Date("2026-10-19T05:30:00.000Z"), // 11:00 IST (earlier today)
      status: "CONFIRMED",
    };
    assert.equal(canClinicianCancel(earlierTodayConfirmed, now), false);

    const exactSameTimeConfirmed = {
      startsAt: new Date("2026-10-19T08:30:00.000Z"), // exactly now
      status: "CONFIRMED",
    };
    assert.equal(canClinicianCancel(exactSameTimeConfirmed, now), false);
  });

  await t.test("cancelled future returns false", () => {
    const cancelledByPatientFuture = {
      startsAt: new Date("2026-10-20T05:30:00.000Z"),
      status: "CANCELLED_BY_PATIENT",
    };
    assert.equal(canClinicianCancel(cancelledByPatientFuture, now), false);

    const cancelledByClinicianFuture = {
      startsAt: new Date("2026-10-20T05:30:00.000Z"),
      status: "CANCELLED_BY_CLINICIAN",
    };
    assert.equal(canClinicianCancel(cancelledByClinicianFuture, now), false);
  });

  await t.test("completed returns false", () => {
    const completedPast = {
      startsAt: new Date("2026-10-18T05:30:00.000Z"),
      status: "COMPLETED",
    };
    assert.equal(canClinicianCancel(completedPast, now), false);

    const completedFuture = {
      startsAt: new Date("2026-10-20T05:30:00.000Z"),
      status: "COMPLETED",
    };
    assert.equal(canClinicianCancel(completedFuture, now), false);
  });
});

