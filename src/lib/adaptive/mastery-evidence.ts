import { labelConcept } from "@/lib/adaptive/engine";
import { isCustomLessonId } from "@/lib/mastery-utils";
import type { AdaptiveProgressRecord, LessonProgressRecord } from "@/lib/types";

export type MasteryStageStatus = "done" | "needs_attention" | "pending";

export interface ProveMasteryStage {
  id:
    | "diagnostic"
    | "lesson"
    | "teach_back"
    | "quiz"
    | "transfer"
    | "verification"
    | "plan";
  label: string;
  status: MasteryStageStatus;
  evidence: string;
}

export type OverallVerificationVerdict =
  | "verified_independent"
  | "verified_assisted"
  | "in_progress"
  | "needs_remediation"
  | "unverified_custom"
  | "not_started";

export interface ProveYourMasterySummary {
  lessonId: string;
  verdict: OverallVerificationVerdict;
  verdictLabel: string;
  evaluationSource: "live" | "demo" | "not_evaluated";
  hintsUsed: number;
  initiallyUnderstood: string[];
  misunderstood: string[];
  corrected: string[];
  stillNeedsPractice: string[];
  stages: ProveMasteryStage[];
}

/**
 * Computes a truthful, deterministic end-to-end "Prove Your Mastery" evidence record.
 * Never awards Independent Verification when hints were used, misconceptions remain active,
 * transfer failed, or the lesson is an unverified custom Study Studio upload.
 */
export function buildProveYourMasterySummary(input: {
  lessonId: string;
  adaptive?: AdaptiveProgressRecord | null;
  progress?: LessonProgressRecord | null;
  hasGeneratedPlan?: boolean;
}): ProveYourMasterySummary {
  const { lessonId, adaptive, progress, hasGeneratedPlan = false } = input;
  const isCustom = isCustomLessonId(lessonId);

  const diagnosticDone =
    adaptive?.diagnosticScore !== null && adaptive?.diagnosticScore !== undefined;
  const transferDone =
    adaptive?.transferScore !== null && adaptive?.transferScore !== undefined;
  const quizDone = Boolean(progress?.lastQuizResult);
  const teachBackDone =
    progress?.lastTeachBackScore !== null && progress?.lastTeachBackScore !== undefined;

  const hintsUsed = adaptive?.hintsUsed ?? 0;
  const initiallyUnderstood = (adaptive?.diagnosticMasteredConcepts ?? []).map(labelConcept);
  const miscStates = adaptive?.misconceptionStates ?? [];
  const activeMisc = miscStates.filter((m) => m.status === "active").map((m) => m.label);
  const corrected = miscStates.filter((m) => m.status === "corrected").map((m) => m.label);
  const openGaps = (
    transferDone
      ? (adaptive?.transferGapConcepts ?? [])
      : (adaptive?.diagnosticGapConcepts ?? [])
  ).map(labelConcept);

  const misunderstood = Array.from(new Set([...activeMisc, ...openGaps]));
  const stillNeedsPractice = Array.from(
    new Set([
      ...activeMisc,
      ...openGaps,
      ...(progress?.lastQuizResult && !progress.lastQuizResult.allCorrect
        ? ["Missed quiz item(s)"]
        : []),
      ...(teachBackDone && (progress?.lastTeachBackScore ?? 0) < 67
        ? ["Teach-Back rubric explanation"]
        : []),
    ])
  );

  const evaluationSource: "live" | "demo" | "not_evaluated" = !teachBackDone
    ? "not_evaluated"
    : progress?.evaluationMode === "live"
      ? "live"
      : "demo";

  const hasAnyActivity = diagnosticDone || teachBackDone || quizDone || transferDone;

  let verdict: OverallVerificationVerdict = "not_started";
  let verdictLabel = "Not Started";
  if (isCustom && hasAnyActivity) {
    verdict = "unverified_custom";
    verdictLabel = "Custom Lesson (Unverified)";
  } else if (!hasAnyActivity) {
    verdict = "not_started";
    verdictLabel = "Not Started";
  } else if (activeMisc.length > 0) {
    verdict = "needs_remediation";
    verdictLabel = "Misconception Active — Fix Before Mastery";
  } else if (
    transferDone &&
    (adaptive?.transferScore ?? 0) === 100 &&
    quizDone &&
    Boolean(progress?.lastQuizResult?.allCorrect) &&
    teachBackDone &&
    (progress?.lastTeachBackScore ?? 0) >= 67
  ) {
    if (hintsUsed === 0) {
      verdict = "verified_independent";
      verdictLabel = "Verified Independent Mastery";
    } else {
      verdict = "verified_assisted";
      verdictLabel = "Completed (Assisted — Hints Used)";
    }
  } else {
    verdict = "in_progress";
    verdictLabel = "Verification In Progress";
  }

  const stages: ProveMasteryStage[] = [
    {
      id: "diagnostic",
      label: "1. Diagnostic Pre-Check",
      status: diagnosticDone ? "done" : "pending",
      evidence: diagnosticDone
        ? `${adaptive!.diagnosticScore}% (${adaptive!.diagnosticGapConcepts.length} gap(s))`
        : "Not taken yet",
    },
    {
      id: "lesson",
      label: "2. Micro-Lesson & Safe Lab",
      status: hasAnyActivity ? "done" : "pending",
      evidence:
        openGaps.length > 0 ? `Focus: ${openGaps[0]}` : hasAnyActivity ? "Practiced" : "Pending",
    },
    {
      id: "teach_back",
      label: "3. Own-Words Teach-Back",
      status: !teachBackDone
        ? "pending"
        : (progress!.lastTeachBackScore ?? 0) >= 67 && activeMisc.length === 0
          ? "done"
          : "needs_attention",
      evidence: teachBackDone
        ? `${progress!.lastTeachBackScore}/100 (${evaluationSource})`
        : "Pending",
    },
    {
      id: "quiz",
      label: "4. 5-Question Quiz",
      status: !quizDone
        ? "pending"
        : progress!.lastQuizResult!.allCorrect
          ? "done"
          : "needs_attention",
      evidence: quizDone
        ? `${progress!.lastQuizResult!.correctCount}/${progress!.lastQuizResult!.totalQuestions}`
        : "Pending",
    },
    {
      id: "transfer",
      label: "5. Unseen Transfer Challenge",
      status: !transferDone
        ? "pending"
        : (adaptive!.transferScore ?? 0) === 100
          ? "done"
          : "needs_attention",
      evidence: transferDone ? `${adaptive!.transferScore}% (${hintsUsed} hint(s))` : "Pending",
    },
    {
      id: "verification",
      label: "6. Independent Verdict",
      status:
        verdict === "verified_independent"
          ? "done"
          : verdict === "needs_remediation" || verdict === "verified_assisted"
            ? "needs_attention"
            : "pending",
      evidence: verdictLabel,
    },
    {
      id: "plan",
      label: "7. 7-Day Study Plan",
      status: hasGeneratedPlan ? "done" : "pending",
      evidence: hasGeneratedPlan ? "Ready below" : "Generate below",
    },
  ];

  return {
    lessonId,
    verdict,
    verdictLabel,
    evaluationSource,
    hintsUsed,
    initiallyUnderstood,
    misunderstood,
    corrected,
    stillNeedsPractice,
    stages,
  };
}
