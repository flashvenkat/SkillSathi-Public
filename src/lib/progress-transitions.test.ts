import { describe, expect, it } from "vitest";
import { buildLearningImpactReport, computeMasteryTier } from "@/lib/adaptive/engine";
import { buildProveYourMasterySummary } from "@/lib/adaptive/mastery-evidence";
import { formatMisconceptionLabel } from "@/lib/misconception-labels";
import { applyQuizResult, applyTeachBackResult } from "@/lib/progress-transitions";
import { loadProgress, upsertLessonProgress } from "@/lib/storage";
import type { QuizGradeResult, TeachBackEvaluation } from "@/lib/types";

function makeMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

function makeEval(
  score: number,
  status: TeachBackEvaluation["evaluationStatus"] = "evaluated",
  isLive = false
): TeachBackEvaluation {
  return {
    mode: isLive ? "live" : "demo",
    isLive,
    score,
    evaluationStatus: status,
    rubricResults: [],
    summary: { en: "ok", hi: "ok", te: "ok" },
    disclaimer: { en: "d", hi: "d", te: "d" },
  };
}

function makeQuiz(correctCount: number, totalQuestions = 5): QuizGradeResult {
  return {
    lessonId: "linux-permissions-01",
    totalQuestions,
    correctCount,
    allCorrect: correctCount === totalQuestions,
    scorePercent: Math.round((correctCount / totalQuestions) * 100),
    questionResults: [],
  };
}

describe("Teach-Back & Quiz persistence across completion orders (V7.1)", () => {
  it("persists Teach-Back score independently BEFORE the Quiz and survives reload", () => {
    const storage = makeMemoryStorage();
    const record = applyTeachBackResult({
      lessonId: "linux-permissions-01",
      evaluation: makeEval(100),
      currentRecord: undefined,
    });
    expect(record).not.toBeNull();
    expect(record!.lastTeachBackScore).toBe(100);
    expect(record!.lastTeachBackStatus).toBe("evaluated");
    expect(record!.lastQuizResult).toBeNull();
    // Never falsely marks mastered without completing Quiz
    expect(record!.review.band).toBe("relearn");
    expect(record!.review.lastQuizCorrect).toBe(false);

    upsertLessonProgress(record!, "en", storage, "en");
    const reloaded = loadProgress(storage);
    expect(reloaded.lessons["linux-permissions-01"]?.lastTeachBackScore).toBe(100);
    expect(reloaded.lessons["linux-permissions-01"]?.lastTeachBackStatus).toBe("evaluated");

    const summary = buildProveYourMasterySummary({
      lessonId: "linux-permissions-01",
      progress: reloaded.lessons["linux-permissions-01"],
    });
    expect(summary.verdict).toBe("in_progress");
    expect(summary.stages.find((s) => s.id === "teach_back")?.status).toBe("done");
  });

  it("preserves persisted Teach-Back score when Quiz runs AFTER a reload", () => {
    const storage = makeMemoryStorage();
    const tb = applyTeachBackResult({
      lessonId: "linux-permissions-01",
      evaluation: makeEval(67),
      currentRecord: undefined,
    })!;
    upsertLessonProgress(tb, "en", storage, "en");

    // Simulate page reload: in-memory teachBackEval is null
    const reloaded = loadProgress(storage);
    const afterQuiz = applyQuizResult({
      lessonId: "linux-permissions-01",
      quizResult: makeQuiz(5, 5),
      teachBackEval: null,
      currentRecord: reloaded.lessons["linux-permissions-01"],
    });

    expect(afterQuiz.lastTeachBackScore).toBe(67);
    expect(afterQuiz.review.lastScore).toBe(84); // avg(67, 100)
    expect(afterQuiz.review.band).toBe("mastered");
  });

  it("recomputes review band when Teach-Back runs AFTER the Quiz (no stale mastery)", () => {
    const afterQuiz = applyQuizResult({
      lessonId: "linux-permissions-01",
      quizResult: makeQuiz(5, 5),
      teachBackEval: null,
      currentRecord: undefined,
    });
    expect(afterQuiz.review.band).toBe("mastered");

    // Later Teach-Back fails (33) -> must downgrade from mastered!
    const afterLowTb = applyTeachBackResult({
      lessonId: "linux-permissions-01",
      evaluation: makeEval(33),
      currentRecord: afterQuiz,
    })!;
    expect(afterLowTb.review.lastScore).toBe(67); // avg(33, 100)
    expect(afterLowTb.review.band).toBe("consolidate");
  });

  it("blocks mastered band when an active misconception exists despite 5/5 quiz", () => {
    const adaptiveWithActiveMisc = {
      lessonId: "linux-permissions-01",
      diagnosticScore: 33,
      diagnosticMasteredConcepts: [],
      diagnosticGapConcepts: ["rubric-rwx"],
      transferScore: null,
      transferMasteredConcepts: [],
      transferGapConcepts: [],
      misconceptionsDetected: ["rwx reversed"],
      misconceptionsCorrected: [],
      misconceptionStates: [
        {
          code: "rwx_reversed",
          label: "rwx reversed",
          linkedRubricId: "rubric-rwx",
          status: "active" as const,
          detectedAt: "2026-12-27T00:00:00.000Z",
          repeatCount: 1,
        },
      ],
      updatedAt: "2026-12-27T00:00:00.000Z",
    };

    const rec = applyQuizResult({
      lessonId: "linux-permissions-01",
      quizResult: makeQuiz(5, 5),
      teachBackEval: makeEval(100),
      currentRecord: undefined,
      adaptive: adaptiveWithActiveMisc,
    });
    expect(rec.review.band).toBe("relearn");
    expect(rec.review.lastQuizCorrect).toBe(false);
  });

  it("ignores unsupported_language offline evaluations without penalizing stored progress", () => {
    const existing = applyTeachBackResult({
      lessonId: "linux-permissions-01",
      evaluation: makeEval(100),
      currentRecord: undefined,
    })!;
    const result = applyTeachBackResult({
      lessonId: "linux-permissions-01",
      evaluation: makeEval(0, "unsupported_language"),
      currentRecord: existing,
    });
    expect(result).toBeNull();
  });

  it("keeps assisted vs independent mastery distinct when hints were used", () => {
    const progress = applyQuizResult({
      lessonId: "linux-permissions-01",
      quizResult: makeQuiz(5, 5),
      teachBackEval: makeEval(100),
      currentRecord: undefined,
    });
    const baseAdaptive = {
      lessonId: "linux-permissions-01",
      diagnosticScore: 33,
      diagnosticMasteredConcepts: [],
      diagnosticGapConcepts: ["rubric-rwx"],
      transferScore: 100,
      transferMasteredConcepts: ["rubric-rwx"],
      transferGapConcepts: [],
      misconceptionsDetected: [],
      misconceptionsCorrected: [],
      updatedAt: "2026-12-27T00:00:00.000Z",
    };
    expect(
      buildProveYourMasterySummary({
        lessonId: "linux-permissions-01",
        adaptive: { ...baseAdaptive, hintsUsed: 1 },
        progress,
      }).verdict
    ).toBe("verified_assisted");
    expect(
      buildProveYourMasterySummary({
        lessonId: "linux-permissions-01",
        adaptive: { ...baseAdaptive, hintsUsed: 0 },
        progress,
      }).verdict
    ).toBe("verified_independent");
  });

  it("reports Teach-Back-only progress as developing (never not_started) until Quiz & Transfer finish", () => {
    const tbOnly = applyTeachBackResult({
      lessonId: "linux-permissions-01",
      evaluation: makeEval(100),
      currentRecord: undefined,
    })!;
    const report = buildLearningImpactReport({
      lessonId: "linux-permissions-01",
      adaptive: null,
      progress: tbOnly,
    });
    expect(report.teachBackScore).toBe(100);
    expect(report.lessonQuizScore).toBeNull();
    expect(report.transferScore).toBeNull();
    expect(report.masteryTier).toBe("developing");

    // Unsupported offline language must still stay not_started (never penalized or inflated)
    expect(
      computeMasteryTier({
        diagnosticScore: null,
        transferScore: null,
        teachBackScore: 0,
        teachBackStatus: "unsupported_language",
        lessonQuizAllCorrect: false,
        hintsUsed: 0,
        activeMisconceptionCount: 0,
        reviewBand: null,
      })
    ).toBe("not_started");
  });

  it("computes developing when active misconception exists, assisted_correct with hints, and independent_mastery when corrected", () => {
    // Active misconception blocks independent mastery despite 100% transfer & quiz
    expect(
      computeMasteryTier({
        diagnosticScore: 33,
        transferScore: 100,
        teachBackScore: 100,
        teachBackStatus: "evaluated",
        lessonQuizAllCorrect: true,
        hintsUsed: 0,
        activeMisconceptionCount: 1,
        reviewBand: "mastered",
      })
    ).toBe("developing");

    // Corrected misconception + hints used -> assisted_correct (NOT independent)
    expect(
      computeMasteryTier({
        diagnosticScore: 33,
        transferScore: 100,
        teachBackScore: 100,
        teachBackStatus: "evaluated",
        lessonQuizAllCorrect: true,
        hintsUsed: 1,
        activeMisconceptionCount: 0,
        reviewBand: "mastered",
      })
    ).toBe("assisted_correct");

    // Corrected misconception + 0 hints -> retained_scheduled / independent_mastery
    expect(
      computeMasteryTier({
        diagnosticScore: 33,
        transferScore: 100,
        teachBackScore: 100,
        teachBackStatus: "evaluated",
        lessonQuizAllCorrect: true,
        hintsUsed: 0,
        activeMisconceptionCount: 0,
        reviewBand: "consolidate",
      })
    ).toBe("independent_mastery");
  });

  it("humanizes internal misconception codes for learner-facing UI", () => {
    expect(formatMisconceptionLabel("mode_role_mismatch")).toBe(
      "your chmod 640 owner/group swap"
    );
    expect(formatMisconceptionLabel("mode role mismatch")).toBe(
      "your chmod 640 owner/group swap"
    );
    expect(formatMisconceptionLabel("chmod_777_overprivilege")).toBe(
      "giving everyone full access (chmod 777)"
    );
  });
});
