import test from "node:test";
import assert from "node:assert/strict";
import { canTransition } from "../../src/modules/clinicians/transition.ts";

const TYPES = ["COUNSELOR", "PSYCHOLOGIST", "CHILD_PSYCHOLOGIST", "PSYCHIATRIST"];
const STATUSES = ["PENDING", "VERIFIED", "REJECTED", "SUSPENDED"];
const ACTIONS = ["VERIFY", "SUSPEND", "REJECT", "REACTIVATE"];

test("Table-driven unit tests for canTransition: all types, statuses, and actions", async (t) => {
  // 1. Comprehensive matrix testing
  for (const type of TYPES) {
    for (const status of STATUSES) {
      for (const action of ACTIONS) {
        await t.test(`${type} in ${status} -> ${action}`, () => {
          // Provide valid registration fields to isolate status and action transition rules
          const profileWithValidReg = {
            type,
            verificationStatus: status,
            rciNumber: "RCI-12345",
            registrationBody: "NMC",
            registrationNumber: "MED-67890",
          };

          const allowed = canTransition(profileWithValidReg, action);

          if (action === "VERIFY") {
            // VERIFY only allowed from PENDING
            assert.equal(allowed, status === "PENDING");
          } else if (action === "SUSPEND") {
            // SUSPEND only allowed from VERIFIED
            assert.equal(allowed, status === "VERIFIED");
          } else if (action === "REJECT") {
            // REJECT only allowed from PENDING
            assert.equal(allowed, status === "PENDING");
          } else if (action === "REACTIVATE") {
            // REACTIVATE only allowed from SUSPENDED or REJECTED
            assert.equal(allowed, status === "SUSPENDED" || status === "REJECTED");
          }
        });
      }
    }
  }

  // 2. Specific registration requirement rules for VERIFY from PENDING
  await t.test("VERIFY registration requirements for COUNSELOR", () => {
    // No registration required
    assert.equal(
      canTransition({ type: "COUNSELOR", verificationStatus: "PENDING" }, "VERIFY"),
      true
    );
    assert.equal(
      canTransition(
        { type: "COUNSELOR", verificationStatus: "PENDING", rciNumber: null },
        "VERIFY"
      ),
      true
    );
  });

  await t.test("VERIFY registration requirements for PSYCHOLOGIST", () => {
    // Requires rciNumber
    assert.equal(
      canTransition(
        { type: "PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: "A123" },
        "VERIFY"
      ),
      true
    );
    assert.equal(
      canTransition(
        { type: "PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: null },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        { type: "PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: "" },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        { type: "PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: "   " },
        "VERIFY"
      ),
      false
    );
  });

  await t.test("VERIFY registration requirements for CHILD_PSYCHOLOGIST", () => {
    // Requires rciNumber
    assert.equal(
      canTransition(
        { type: "CHILD_PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: "CP-999" },
        "VERIFY"
      ),
      true
    );
    assert.equal(
      canTransition(
        { type: "CHILD_PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: null },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        { type: "CHILD_PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: "" },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        { type: "CHILD_PSYCHOLOGIST", verificationStatus: "PENDING", rciNumber: "  " },
        "VERIFY"
      ),
      false
    );
  });

  await t.test("VERIFY registration requirements for PSYCHIATRIST", () => {
    // Requires both registrationBody AND registrationNumber
    assert.equal(
      canTransition(
        {
          type: "PSYCHIATRIST",
          verificationStatus: "PENDING",
          registrationBody: "Delhi Medical Council",
          registrationNumber: "DMC-4455",
        },
        "VERIFY"
      ),
      true
    );
    assert.equal(
      canTransition(
        {
          type: "PSYCHIATRIST",
          verificationStatus: "PENDING",
          registrationBody: "NMC",
          registrationNumber: null,
        },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        {
          type: "PSYCHIATRIST",
          verificationStatus: "PENDING",
          registrationBody: null,
          registrationNumber: "12345",
        },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        {
          type: "PSYCHIATRIST",
          verificationStatus: "PENDING",
          registrationBody: "   ",
          registrationNumber: "12345",
        },
        "VERIFY"
      ),
      false
    );
    assert.equal(
      canTransition(
        {
          type: "PSYCHIATRIST",
          verificationStatus: "PENDING",
          registrationBody: "NMC",
          registrationNumber: "   ",
        },
        "VERIFY"
      ),
      false
    );
  });
});
