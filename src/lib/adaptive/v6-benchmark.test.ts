import { describe, expect, it } from "vitest";
import { runSyntheticLearnerBenchmark } from "@/lib/adaptive/benchmark-runner";

describe("SkillSathi 6.0 reproducible 7-profile synthetic learner benchmark", () => {
  it("runs all 7 profiles through the real adaptive engine with zero PII leaks and valid session isolation", () => {
    const summary = runSyntheticLearnerBenchmark();
    expect(summary.generatedBy).toBe("synthetic_deterministic_engine");
    expect(summary.disclaimer).toMatch(/NOT human learner trials/i);
    expect(summary.profiles).toHaveLength(7);
    expect(summary.allIntegrityChecksPassed).toBe(true);

    const byId = Object.fromEntries(summary.profiles.map((p) => [p.profileId, p]));

    expect(byId["absolute_beginner"]!.diagnosticScore).toBe(0);
    expect(byId["absolute_beginner"]!.flaggedGapCount).toBe(3);

    expect(byId["misconception_heavy"]!.activeMisconceptionsAfter).toBeGreaterThanOrEqual(1);
    expect(byId["misconception_heavy"]!.correctedMisconceptionsAfter).toBe(0);
    expect(byId["misconception_heavy"]!.teachBackScore).toBeLessThanOrEqual(33);

    expect(byId["intermediate_python"]!.transferScore).toBe(100);
    expect(byId["advanced_phishing"]!.diagnosticScore).toBe(100);
    expect(byId["advanced_phishing"]!.deltaPoints).toBe(0);

    expect(byId["hint_dependent"]!.masteryTier).toBe("assisted_correct");
    expect(byId["hint_dependent"]!.hintsUsed).toBe(2);

    expect(byId["independent_retake"]!.sessionIsolationPassed).toBe(true);
    expect(byId["independent_retake"]!.transferScore).toBeNull();
    expect(byId["independent_retake"]!.deltaPoints).toBeNull();
  });
});
