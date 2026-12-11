"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { TELE_MANAS_NUMBER, EMERGENCY_NUMBER } from "@/lib/helplines";
import { saveAssessment, type SaveResult } from "./actions";

export function AssessmentForm({ type, ids }: { type: "PHQ9" | "GAD7"; ids: string[] }) {
  const [result, setResult] = useState<SaveResult | null>(null);
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const answers = ids.map((questionId) => ({ questionId, score: Number(data.get(questionId)) }));
    start(async () => {
      try {
        setResult(await saveAssessment({ type, answers }));
      } catch {
        setResult({ success: false, error: "Could not save. Please try again." });
      }
    });
  }

  if (result?.success) {
    return result.flaggedForRisk ? (
      <Alert className="mb-4" variant="crisis" title="You do not have to handle this alone">
        Call Tele-MANAS on <a className="underline" href={`tel:${TELE_MANAS_NUMBER}`}>{TELE_MANAS_NUMBER}</a>.
        If you are in immediate danger, call <a className="underline" href={`tel:${EMERGENCY_NUMBER}`}>{EMERGENCY_NUMBER}</a>.
      </Alert>
    ) : (
      <Alert className="mb-4" variant="success">Your answers are saved.</Alert>
    );
  }

  return (
    <form onSubmit={submit} className="mb-10 flex flex-col gap-4">
      <h2 className="font-heading text-lg font-semibold">{type === "PHQ9" ? "PHQ-9" : "GAD-7"}</h2>
      {ids.map((id, i) => (
        <fieldset key={id}>
          <legend className="text-sm">{i + 1}. [Question text to be added after clinical review]</legend>
          <div className="flex gap-4">
            {[0, 1, 2, 3].map((n) => (
              <label key={n} className="min-h-[44px] min-w-[44px] flex items-center gap-1 text-sm">
                <input type="radio" name={id} value={n} required /> [{n}]
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {result && <Alert variant="warning">{result.error}</Alert>}
      <Button type="submit" isLoading={pending}>Save answers</Button>
    </form>
  );
}
