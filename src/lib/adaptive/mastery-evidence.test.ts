import { describe, expect, it } from "vitest";
import { buildProveYourMasterySummary } from "@/lib/adaptive/mastery-evidence";
import {
  buildSevenDayRevisionPlan,
  formatRevisionPlanMarkdown,
} from "@/lib/adaptive/revision-planner";
import { computeVerifiedMasterySummary } from "@/lib/mastery-utils";

describe("Prove Your Mastery evidence chain", () => {
  it("awards verified_independent ONLY when all gates pass with 0 hints and 0 active misconceptions", () => {
    const summary = buildProveYourMasterySummary({
      lessonId: "linux-permissions-01",
      hasGeneratedPlan: true,
      adaptive: {
        lessonId: "linux-permissions-01",
        diagnosticScore: 33,
        diagnosticMasteredConcepts: ["lx_ugo"],
        diagnosticGapConcepts: ["lx_rwx"],
        transferScore: 100,
        transferMasteredConcepts: ["lx_ugo", "lx_rwx", "lx_640"],
        transferGapConcepts: [],
        misconceptionsDetected: ["chmod_777_overprivilege"],
        misconceptionsCorrected: ["chmod_777_overprivilege"],
        misconceptionStates: [
          {
            code: "chmod_777_overprivilege",
            label: "chmod 777 overprivilege",
            linkedRubricId: "rubric-chmod-640",
            status: "corrected",
            detectedAt: "2026-12-27T00:00:00.000Z",
            repeatCount: 1,
          },
        ],
        hintsUsed: 0,
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
      progress: {
        lessonId: "linux-permissions-01",
        lastTeachBackScore: 100,
        evaluationMode: "demo",
        lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
        review: {
          lessonId: "linux-permissions-01",
          band: "mastered",
          step: 0,
          lastScore: 100,
          lastQuizCorrect: true,
          reviewedAt: "2026-12-27T00:00:00.000Z",
          dueAt: "2027-01-01T00:00:00.000Z",
        },
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
    });

    expect(summary.verdict).toBe("verified_independent");
    expect(summary.hintsUsed).toBe(0);
    expect(summary.corrected).toHaveLength(1);
    expect(summary.stillNeedsPractice).toHaveLength(0);
    expect(summary.stages.every((s) => s.status === "done")).toBe(true);
  });

  it("distinguishes assisted completion when hints were used", () => {
    const summary = buildProveYourMasterySummary({
      lessonId: "linux-permissions-01",
      adaptive: {
        lessonId: "linux-permissions-01",
        diagnosticScore: 33,
        diagnosticMasteredConcepts: [],
        diagnosticGapConcepts: ["lx_rwx"],
        transferScore: 100,
        transferMasteredConcepts: ["lx_rwx"],
        transferGapConcepts: [],
        misconceptionsDetected: [],
        misconceptionsCorrected: [],
        hintsUsed: 2,
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
      progress: {
        lessonId: "linux-permissions-01",
        lastTeachBackScore: 100,
        evaluationMode: "demo",
        lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
        review: {
          lessonId: "linux-permissions-01",
          band: "mastered",
          step: 0,
          lastScore: 100,
          lastQuizCorrect: true,
          reviewedAt: "2026-12-27T00:00:00.000Z",
          dueAt: "2027-01-01T00:00:00.000Z",
        },
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
    });
    expect(summary.verdict).toBe("verified_assisted");
  });

  it("blocks mastery when an active misconception remains", () => {
    const summary = buildProveYourMasterySummary({
      lessonId: "linux-permissions-01",
      adaptive: {
        lessonId: "linux-permissions-01",
        diagnosticScore: 67,
        diagnosticMasteredConcepts: ["lx_ugo"],
        diagnosticGapConcepts: [],
        transferScore: 100,
        transferMasteredConcepts: ["lx_ugo"],
        transferGapConcepts: [],
        misconceptionsDetected: ["rwx_reversed"],
        misconceptionsCorrected: [],
        misconceptionStates: [
          {
            code: "rwx_reversed",
            label: "rwx reversed",
            linkedRubricId: "rubric-rwx",
            status: "active",
            detectedAt: "2026-12-27T00:00:00.000Z",
            repeatCount: 1,
          },
        ],
        hintsUsed: 0,
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
      progress: {
        lessonId: "linux-permissions-01",
        lastTeachBackScore: 33,
        evaluationMode: "demo",
        lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
        review: {
          lessonId: "linux-permissions-01",
          band: "relearn",
          step: 0,
          lastScore: 67,
          lastQuizCorrect: true,
          reviewedAt: "2026-12-27T00:00:00.000Z",
          dueAt: "2026-12-27T00:00:00.000Z",
        },
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
    });
    expect(summary.verdict).toBe("needs_remediation");
    expect(summary.stillNeedsPractice.length).toBeGreaterThan(0);
  });

  it("keeps custom Study Studio lessons clearly marked unverified_custom", () => {
    const summary = buildProveYourMasterySummary({
      lessonId: "custom-notes-123",
      progress: {
        lessonId: "custom-notes-123",
        lastTeachBackScore: 100,
        evaluationMode: "demo",
        lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
        review: {
          lessonId: "custom-notes-123",
          band: "mastered",
          step: 0,
          lastScore: 100,
          lastQuizCorrect: true,
          reviewedAt: "2026-12-27T00:00:00.000Z",
          dueAt: "2027-01-01T00:00:00.000Z",
        },
        updatedAt: "2026-12-27T00:00:00.000Z",
      },
    });
    expect(summary.verdict).toBe("unverified_custom");
  });

  it("separates assisted vs independent achievements explicitly in exported Markdown reports", () => {
    const plan = buildSevenDayRevisionPlan({ lessonId: "linux-permissions-01" });
    const assistedMd = formatRevisionPlanMarkdown(plan, {
      status: "assisted_hints_used",
      label: "Assisted (Hints Used — Not Independent)",
      assisted: true,
      independent: false,
      masteryTier: "assisted_correct",
      hintsUsed: 1,
      transferScore: 100,
    });
    expect(assistedMd).toContain("Assisted (Hints Used): yes");
    expect(assistedMd).toContain("Independent Mastery Verified: no");

    const indepMd = formatRevisionPlanMarkdown(plan, {
      status: "independent_verified",
      label: "Verified Independent Mastery",
      assisted: false,
      independent: true,
      masteryTier: "independent_mastery",
      hintsUsed: 0,
      transferScore: 100,
    });
    expect(indepMd).toContain("Assisted (Hints Used): no");
    expect(indepMd).toContain("Independent Mastery Verified: yes");
  });

  it("excludes hint-assisted completions from independent Verified Mastered count", () => {
    const baseStore = {
      version: 1 as const,
      language: "en" as const,
      lessons: {
        "linux-permissions-01": {
          lessonId: "linux-permissions-01",
          lastTeachBackScore: 100,
          evaluationMode: "demo" as const,
          evaluationTrust: "verified_builtin" as const,
          lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
          review: {
            lessonId: "linux-permissions-01",
            band: "mastered" as const,
            step: 0,
            lastScore: 100,
            lastQuizCorrect: true,
            reviewedAt: "2026-12-28T00:00:00.000Z",
            dueAt: "2027-01-02T00:00:00.000Z",
          },
          updatedAt: "2026-12-28T00:00:00.000Z",
        },
      },
      adaptive: {
        "linux-permissions-01": {
          lessonId: "linux-permissions-01",
          diagnosticScore: 33,
          diagnosticMasteredConcepts: [],
          diagnosticGapConcepts: ["rubric-chmod-640"],
          transferScore: 100,
          transferMasteredConcepts: ["rubric-chmod-640"],
          transferGapConcepts: [],
          misconceptionsDetected: [],
          misconceptionsCorrected: [],
          hintsUsed: 1,
          updatedAt: "2026-12-28T00:00:00.000Z",
        },
      },
    };
    const assistedSummary = computeVerifiedMasterySummary(baseStore);
    expect(assistedSummary.builtinMastered).toBe(0);
    expect(assistedSummary.builtinAssisted).toBe(1);

    const indepSummary = computeVerifiedMasterySummary({
      ...baseStore,
      adaptive: {
        "linux-permissions-01": {
          ...baseStore.adaptive["linux-permissions-01"]!,
          hintsUsed: 0,
        },
      },
    });
    expect(indepSummary.builtinMastered).toBe(1);
    expect(indepSummary.builtinAssisted).toBe(0);
  });
});
