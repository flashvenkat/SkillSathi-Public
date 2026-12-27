import {
  applyMisconceptionEvaluation,
  buildAdaptivePlan,
  buildLearningImpactReport,
  clearMisconceptionsByTransfer,
  gradeAdaptiveCheck,
  startNewDiagnosticSession,
  type MasteryTier,
} from "@/lib/adaptive/engine";
import { getAdaptiveBank } from "@/lib/adaptive/question-bank";
import {
  buildSevenDayRevisionPlan,
  formatRevisionPlanMarkdown,
} from "@/lib/adaptive/revision-planner";
import { evaluateTeachBackDemo } from "@/lib/evaluate-demo";
import { LESSONS } from "@/lib/lessons";
import type { AdaptiveProgressRecord } from "@/lib/types";

export interface SyntheticLearnerProfileResult {
  profileId: string;
  label: string;
  lessonId: string;
  diagnosticScore: number;
  transferScore: number | null;
  deltaPoints: number | null;
  flaggedGapCount: number;
  highlightedSectionCount: number;
  teachBackScore: number;
  activeMisconceptionsAfter: number;
  correctedMisconceptionsAfter: number;
  hintsUsed: number;
  masteryTier: MasteryTier;
  revisionDays: number;
  exportContainsZeroPii: boolean;
  sessionIsolationPassed: boolean;
}

export interface BenchmarkSummary {
  generatedBy: "synthetic_deterministic_engine";
  disclaimer: string;
  profiles: SyntheticLearnerProfileResult[];
  allIntegrityChecksPassed: boolean;
}

function makeAnswers(
  questions: readonly { id: string; correctOptionId: string; options: { id: string }[] }[],
  correctMask: boolean[]
): Record<string, string> {
  const out: Record<string, string> = {};
  questions.forEach((q, i) => {
    if (correctMask[i]) {
      out[q.id] = q.correctOptionId;
    } else {
      const wrong = q.options.find((o) => o.id !== q.correctOptionId);
      if (wrong) out[q.id] = wrong.id;
    }
  });
  return out;
}

/**
 * Reproducible offline synthetic learner evaluation executing the REAL SkillSathi engine.
 * NOT human-participant data — clearly labelled synthetic benchmark only.
 */
export function runSyntheticLearnerBenchmark(now = new Date("2026-12-27T04:00:00.000Z")): BenchmarkSummary {
  const linux = LESSONS.find((l) => l.id === "linux-permissions-01")!;
  const python = LESSONS.find((l) => l.id === "python-validation-01")!;
  const phish = LESSONS.find((l) => l.id === "phishing-urls-01")!;
  const linuxBank = getAdaptiveBank(linux.id)!;
  const pythonBank = getAdaptiveBank(python.id)!;
  const phishBank = getAdaptiveBank(phish.id)!;

  const specs: Array<{
    id: string;
    label: string;
    lesson: typeof linux;
    bank: typeof linuxBank;
    dxMask: boolean[];
    trMask: boolean[] | null;
    teachBackText: string;
    initialMisconception?: string;
    hintsUsed: number;
    testRetakeIsolation?: boolean;
  }> = [
    {
      id: "absolute_beginner",
      label: "Absolute Beginner",
      lesson: linux,
      bank: linuxBank,
      dxMask: [false, false, false],
      trMask: [true, false, true],
      teachBackText: "Owner gets read and write permissions on the file.",
      hintsUsed: 1,
    },
    {
      id: "partial_knowledge",
      label: "Partially Knowledgeable",
      lesson: linux,
      bank: linuxBank,
      dxMask: [true, false, false],
      trMask: [true, true, false],
      teachBackText: "Read write execute control permissions for owner, group, and others.",
      hintsUsed: 0,
    },
    {
      id: "misconception_heavy",
      label: "Misconception-Heavy Learner",
      lesson: linux,
      bank: linuxBank,
      dxMask: [false, false, false],
      trMask: [false, true, false],
      teachBackText: "Always use chmod 777 because it is safe and recommended for private configs.",
      initialMisconception: "chmod_777_overprivilege",
      hintsUsed: 1,
    },
    {
      id: "intermediate_python",
      label: "Intermediate (Python Validation)",
      lesson: python,
      bank: pythonBank,
      dxMask: [true, false, true],
      trMask: [true, true, true],
      teachBackText: "Use int() inside try/except ValueError, check allowlists, and never call eval() on user input.",
      hintsUsed: 0,
    },
    {
      id: "advanced_phishing",
      label: "Advanced (Phishing URLs)",
      lesson: phish,
      bank: phishBank,
      dxMask: [true, true, true],
      trMask: [true, true, true],
      teachBackText: "Read the real domain before the first slash, HTTPS only encrypts traffic and does not prove safety, avoid urgent short links.",
      hintsUsed: 0,
    },
    {
      id: "hint_dependent",
      label: "Hint-Dependent Learner",
      lesson: linux,
      bank: linuxBank,
      dxMask: [false, true, false],
      trMask: [true, true, true],
      teachBackText: "rwx ka matlab read write execute hai, aur owner group others ko chmod 640 se least privilege dete hain.",
      hintsUsed: 2,
    },
    {
      id: "independent_retake",
      label: "Independent Learner (Retake Isolation Check)",
      lesson: linux,
      bank: linuxBank,
      dxMask: [true, false, true],
      trMask: null,
      teachBackText: "Read, write, execute control owner, group, and others; chmod 640 follows least privilege.",
      hintsUsed: 0,
      testRetakeIsolation: true,
    },
  ];

  const profiles: SyntheticLearnerProfileResult[] = specs.map((sp) => {
    const dxRes = gradeAdaptiveCheck(sp.bank.diagnostic, makeAnswers(sp.bank.diagnostic, sp.dxMask));
    const plan = buildAdaptivePlan(sp.lesson.id, {
      scorePercent: dxRes.scorePercent,
      masteredConceptIds: dxRes.masteredConceptIds,
      gapConceptIds: dxRes.gapConceptIds,
    });

    let rec: AdaptiveProgressRecord = startNewDiagnosticSession(null, sp.lesson.id, dxRes, now);
    rec = { ...rec, hintsUsed: sp.hintsUsed };

    if (sp.initialMisconception) {
      rec = applyMisconceptionEvaluation(rec, {
        activeCode: sp.initialMisconception,
        explanationLength: sp.teachBackText.length,
        evaluationScore: 0,
        metRubricIds: [],
        now,
      });
    }

    const tb = evaluateTeachBackDemo(sp.lesson, sp.teachBackText);
    const metRubricIds = tb.rubricResults.filter((r) => r.met).map((r) => r.criterionId);
    rec = applyMisconceptionEvaluation(rec, {
      activeCode: sp.initialMisconception && tb.score <= 33 ? sp.initialMisconception : null,
      explanationLength: sp.teachBackText.length,
      evaluationScore: tb.score,
      metRubricIds,
      now,
    });

    let sessionIsolationPassed = true;
    if (sp.testRetakeIsolation) {
      // Simulate prior completed 100% transfer, then restart Diagnostic -> MUST clear stale transfer!
      rec = {
        ...rec,
        transferScore: 100,
        transferMasteredConcepts: ["rubric-rwx", "rubric-ugo", "rubric-chmod-640"],
      };
      rec = startNewDiagnosticSession(rec, sp.lesson.id, dxRes, new Date(now.getTime() + 60_000));
      sessionIsolationPassed = rec.transferScore === null && (rec.history?.length ?? 0) === 1;
    } else if (sp.trMask) {
      const trRes = gradeAdaptiveCheck(sp.bank.transfer, makeAnswers(sp.bank.transfer, sp.trMask));
      rec = clearMisconceptionsByTransfer(rec, trRes.masteredConceptIds, now);
      rec = {
        ...rec,
        transferScore: trRes.scorePercent,
        transferMasteredConcepts: trRes.masteredConceptIds,
        transferGapConcepts: trRes.gapConceptIds,
      };
    }

    const impact = buildLearningImpactReport({ lessonId: sp.lesson.id, adaptive: rec, now });
    const revPlan = buildSevenDayRevisionPlan({ lessonId: sp.lesson.id, adaptive: rec, now });
    const md = formatRevisionPlanMarkdown(revPlan);
    const exportContainsZeroPii =
      !md.includes("@") && !md.toLowerCase().includes("majjari") && !md.includes(sp.teachBackText);

    return {
      profileId: sp.id,
      label: sp.label,
      lessonId: sp.lesson.id,
      diagnosticScore: dxRes.scorePercent,
      transferScore: impact.transferScore,
      deltaPoints: impact.deltaPoints,
      flaggedGapCount: dxRes.gapConceptIds.length,
      highlightedSectionCount: plan.prioritySectionIds.length,
      teachBackScore: tb.score,
      activeMisconceptionsAfter: impact.activeMisconceptions.length,
      correctedMisconceptionsAfter: impact.misconceptionsCorrected.length,
      hintsUsed: impact.hintsUsed,
      masteryTier: impact.masteryTier,
      revisionDays: revPlan.days.length,
      exportContainsZeroPii,
      sessionIsolationPassed,
    };
  });

  const allIntegrityChecksPassed = profiles.every(
    (p) =>
      p.revisionDays === 7 &&
      p.exportContainsZeroPii &&
      p.sessionIsolationPassed &&
      p.highlightedSectionCount <= p.flaggedGapCount
  );

  return {
    generatedBy: "synthetic_deterministic_engine",
    disclaimer:
      "Synthetic deterministic evaluation profiles executing SkillSathi's real engine — NOT human learner trials or scientifically validated efficacy claims.",
    profiles,
    allIntegrityChecksPassed,
  };
}
