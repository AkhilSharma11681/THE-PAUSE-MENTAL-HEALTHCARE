import test from "node:test";
import assert from "node:assert/strict";
import {
  questionIds,
  validateAnswers,
  severityFor,
  scoreAssessment,
  MAX_SCORE,
} from "../../src/modules/assessments/scoring.ts";

function answers(kind, scores) {
  return questionIds(kind).map((questionId, i) => ({ questionId, score: scores[i] }));
}
const all = (kind, n) => answers(kind, Array(questionIds(kind).length).fill(n));

test("question ids", () => {
  assert.equal(questionIds("PHQ9").length, 9);
  assert.equal(questionIds("GAD7").length, 7);
  assert.equal(questionIds("PHQ9")[8], "phq9_9");
});

test("PHQ-9 severity boundaries", () => {
  const cases = [
    [0, "MINIMAL"], [4, "MINIMAL"], [5, "MILD"], [9, "MILD"],
    [10, "MODERATE"], [14, "MODERATE"], [15, "MODERATELY_SEVERE"],
    [19, "MODERATELY_SEVERE"], [20, "SEVERE"], [27, "SEVERE"],
  ];
  for (const [score, sev] of cases) assert.equal(severityFor("PHQ9", score), sev);
});

test("GAD-7 severity boundaries", () => {
  const cases = [
    [0, "MINIMAL"], [4, "MINIMAL"], [5, "MILD"], [9, "MILD"],
    [10, "MODERATE"], [14, "MODERATE"], [15, "SEVERE"], [21, "SEVERE"],
  ];
  for (const [score, sev] of cases) assert.equal(severityFor("GAD7", score), sev);
});

test("severityFor rejects out-of-range totals", () => {
  assert.throws(() => severityFor("PHQ9", 28));
  assert.throws(() => severityFor("GAD7", 22));
  assert.throws(() => severityFor("PHQ9", -1));
  assert.throws(() => severityFor("PHQ9", 1.5));
});

test("minimum and maximum totals", () => {
  assert.equal(scoreAssessment("PHQ9", all("PHQ9", 0)).totalScore, 0);
  assert.equal(scoreAssessment("PHQ9", all("PHQ9", 3)).totalScore, MAX_SCORE.PHQ9);
  assert.equal(scoreAssessment("GAD7", all("GAD7", 3)).totalScore, MAX_SCORE.GAD7);
});

test("PHQ-9 item 9 above zero flags risk, even with a low total", () => {
  const low = answers("PHQ9", [0, 0, 0, 0, 0, 0, 0, 0, 1]);
  const r = scoreAssessment("PHQ9", low);
  assert.equal(r.totalScore, 1);
  assert.equal(r.severity, "MINIMAL");
  assert.equal(r.flaggedForRisk, true);
  for (const s of [1, 2, 3]) {
    assert.equal(scoreAssessment("PHQ9", answers("PHQ9", [0, 0, 0, 0, 0, 0, 0, 0, s])).flaggedForRisk, true);
  }
});

test("PHQ-9 item 9 of zero does not flag, even with a high total", () => {
  const high = answers("PHQ9", [3, 3, 3, 3, 3, 3, 3, 3, 0]);
  const r = scoreAssessment("PHQ9", high);
  assert.equal(r.severity, "SEVERE");
  assert.equal(r.flaggedForRisk, false);
});

test("GAD-7 never flags risk", () => {
  assert.equal(scoreAssessment("GAD7", all("GAD7", 3)).flaggedForRisk, false);
});

test("validation rejects bad input", () => {
  const good = all("PHQ9", 1);
  assert.equal(validateAnswers("PHQ9", good).ok, true);
  const bad = [
    "not a list",
    good.slice(1),
    [...good, { questionId: "phq9_10", score: 1 }],
    good.map((a, i) => (i === 0 ? { ...a, score: 4 } : a)),
    good.map((a, i) => (i === 0 ? { ...a, score: -1 } : a)),
    good.map((a, i) => (i === 0 ? { ...a, score: 1.5 } : a)),
    good.map((a, i) => (i === 0 ? { ...a, score: "2" } : a)),
    good.map((a, i) => (i === 1 ? { ...a, questionId: "phq9_1" } : a)),
    good.map((a, i) => (i === 0 ? { ...a, questionId: "gad7_1" } : a)),
    [null, ...good.slice(1)],
  ];
  for (const b of bad) assert.equal(validateAnswers("PHQ9", b).ok, false);
});

test("GAD-7 answers are not accepted as PHQ-9", () => {
  assert.equal(validateAnswers("PHQ9", all("GAD7", 1)).ok, false);
});

test("scoreAssessment throws on invalid answers", () => {
  assert.throws(() => scoreAssessment("PHQ9", []));
});
