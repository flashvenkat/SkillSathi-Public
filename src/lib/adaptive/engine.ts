import { getAdaptiveBank, type AdaptiveQuestion } from "@/lib/adaptive/question-bank";
import { scheduleReview, type ReviewBand } from "@/lib/review";
import type { LessonProgressRecord, LocalizedText } from "@/lib/types";

export interface AdaptiveCheckResult {
  lessonId: string;
  stage: "diagnostic" | "transfer";
  total: number;
  correct: number;
  scorePercent: number;
  masteredConceptIds: string[];
  gapConceptIds: string[];
  questionResults: Array<{
    questionId: string;
    conceptId: string;
    linkedSectionId: string;
    status: "correct" | "incorrect" | "missing" | "unknown_choice";
    selectedOptionId: string | null;
    correctOptionId: string;
  }>;
}

export function gradeAdaptiveCheck(
  questions: readonly AdaptiveQuestion[],
  answers: Record<string, string | undefined>
): AdaptiveCheckResult {
  const first = questions[0];
  const lessonId = first?.lessonId ?? "";
  const stage = first?.stage ?? "diagnostic";

  const masteredConceptIds: string[] = [];
  const gapConceptIds: string[] = [];
  let correct = 0;

  const questionResults = questions.map((q) => {
    const raw = answers[q.id];
    const validIds = new Set(q.options.map((o) => o.id));
    let status: "correct" | "incorrect" | "missing" | "unknown_choice";
    let selectedOptionId: string | null = null;

    if (!raw || raw.trim().length === 0) {
      status = "missing";
    } else if (!validIds.has(raw)) {
      status = "unknown_choice";
      selectedOptionId = raw;
    } else if (raw === q.correctOptionId) {
      status = "correct";
      selectedOptionId = raw;
      correct += 1;
    } else {
      status = "incorrect";
      selectedOptionId = raw;
    }

    if (status === "correct") {
      if (!masteredConceptIds.includes(q.conceptId)) masteredConceptIds.push(q.conceptId);
    } else if (!gapConceptIds.includes(q.conceptId)) {
      gapConceptIds.push(q.conceptId);
    }

    return {
      questionId: q.id,
      conceptId: q.conceptId,
      linkedSectionId: q.linkedSectionId,
      status,
      selectedOptionId,
      correctOptionId: q.correctOptionId,
    };
  });

  const total = questions.length;
  const scorePercent = total === 0 ? 0 : Math.round((correct / total) * 100);

  return {
    lessonId,
    stage,
    total,
    correct,
    scorePercent,
    masteredConceptIds,
    gapConceptIds,
    questionResults,
  };
}

export interface AdaptiveLessonPlan {
  lessonId: string;
  hasDiagnostic: boolean;
  priorityConceptIds: string[];
  prioritySectionIds: string[];
  familiarConceptIds: string[];
  summary: string;
}

export function buildAdaptivePlan(
  lessonId: string,
  diagnostic: { masteredConceptIds: string[]; gapConceptIds: string[]; scorePercent: number } | null | undefined
): AdaptiveLessonPlan {
  const bank = getAdaptiveBank(lessonId);
  if (!diagnostic || !bank) {
    return {
      lessonId,
      hasDiagnostic: false,
      priorityConceptIds: [],
      prioritySectionIds: [],
      familiarConceptIds: [],
      summary: "Take the quick 3-question diagnostic first to personalize lesson highlights.",
    };
  }

  const prioritySectionIds = bank.diagnostic
    .filter((q) => diagnostic.gapConceptIds.includes(q.conceptId))
    .map((q) => q.linkedSectionId);

  const uniqueSections = Array.from(new Set(prioritySectionIds));

  const summary =
    diagnostic.gapConceptIds.length === 0
      ? `Diagnostic ${diagnostic.scorePercent}/100 — all 3 core concepts look familiar. Skim the highlights and jump to the lab & transfer check.`
      : `Diagnostic ${diagnostic.scorePercent}/100 — focus first on the ${diagnostic.gapConceptIds.length} highlighted concept(s) below before Teach-Back.`;

  return {
    lessonId,
    hasDiagnostic: true,
    priorityConceptIds: diagnostic.gapConceptIds,
    prioritySectionIds: uniqueSections,
    familiarConceptIds: diagnostic.masteredConceptIds,
    summary,
  };
}

export interface AdaptiveSessionRecord {
  lessonId: string;
  diagnosticScore: number | null;
  diagnosticMasteredConcepts: string[];
  diagnosticGapConcepts: string[];
  transferScore: number | null;
  transferMasteredConcepts: string[];
  transferGapConcepts: string[];
  misconceptionsDetected: string[];
  misconceptionsCorrected: string[];
  updatedAt: string;
}

export interface LearningImpactReport {
  lessonId: string;
  isIllustrativeFixture: boolean;
  diagnosticScore: number | null;
  lessonQuizScore: number | null;
  teachBackScore: number | null;
  transferScore: number | null;
  deltaPoints: number | null;
  conceptsMastered: string[];
  misconceptionsDetected: string[];
  misconceptionsCorrected: string[];
  remainingGaps: string[];
  recommendedBand: ReviewBand | null;
  recommendedIntervalLabel: string;
  scoringFormula: string;
  honestCaveat: string;
}

const CONCEPT_LABELS: Record<string, string> = {
  "rubric-rwx": "Read / Write / Execute bits",
  "rubric-ugo": "Owner / Group / Others scope",
  "rubric-chmod-640": "Least-privilege chmod choice",
  "rubric-py-parse": "Safe type parsing & range checks",
  "rubric-py-allowlist": "Allowlist over blocklist",
  "rubric-py-no-eval": "Rejecting eval() on untrusted input",
  "rubric-phish-domain": "Reading the real registrable domain",
  "rubric-phish-https": "HTTPS padlock myth & lookalikes",
  "rubric-phish-tricks": "Urgency cues & shortened URLs",
};

export function labelConcept(id: string): string {
  return CONCEPT_LABELS[id] ?? id;
}

export function buildLearningImpactReport(input: {
  lessonId: string;
  adaptive?: AdaptiveSessionRecord | null;
  progress?: LessonProgressRecord | null;
  isIllustrativeFixture?: boolean;
  now?: Date;
}): LearningImpactReport {
  const { lessonId, adaptive, progress, isIllustrativeFixture = false, now = new Date() } = input;

  const diagnosticScore = adaptive?.diagnosticScore ?? null;
  const transferScore = adaptive?.transferScore ?? null;
  const teachBackScore = progress?.lastTeachBackScore ?? null;
  const lessonQuizScore =
    progress?.lastQuizResult && progress.lastQuizResult.totalQuestions > 0
      ? Math.round((progress.lastQuizResult.correctCount / progress.lastQuizResult.totalQuestions) * 100)
      : null;

  const deltaPoints =
    diagnosticScore !== null && transferScore !== null
      ? transferScore - diagnosticScore
      : null;

  const masteredSet = new Set<string>([
    ...(adaptive?.transferMasteredConcepts ?? []),
    ...(transferScore === null ? adaptive?.diagnosticMasteredConcepts ?? [] : []),
  ]);

  const remainingGapSet = new Set<string>(
    adaptive?.transferScore !== null && adaptive?.transferScore !== undefined
      ? adaptive.transferGapConcepts
      : adaptive?.diagnosticGapConcepts ?? []
  );

  // If a concept is mastered in transfer, remove it from remaining gaps.
  for (const id of masteredSet) {
    remainingGapSet.delete(id);
  }

  const evidenceScores = [teachBackScore, lessonQuizScore, transferScore].filter(
    (v): v is number => v !== null
  );
  const combinedEvidence =
    evidenceScores.length > 0
      ? Math.round(evidenceScores.reduce((a, b) => a + b, 0) / evidenceScores.length)
      : null;

  const allQuizCorrect = progress?.lastQuizResult?.allCorrect ?? false;
  let recommendedBand: ReviewBand | null = null;
  let recommendedIntervalLabel = "Complete Quiz or Transfer Check to schedule revision.";

  if (combinedEvidence !== null) {
    const hasPostCheck = lessonQuizScore !== null || transferScore !== null;
    const quizOkForBand = progress?.lastQuizResult ? allQuizCorrect : (transferScore ?? 0) === 100;
    const scheduled = scheduleReview({
      lessonId,
      score: combinedEvidence,
      quizCorrect: hasPostCheck ? quizOkForBand : false,
      previous: progress?.review ?? null,
      now,
    });
    recommendedBand = scheduled.band;
    recommendedIntervalLabel =
      scheduled.band === "relearn"
        ? "Immediate review (0 days) — address gaps and retry."
        : scheduled.band === "consolidate"
          ? "Consolidate schedule (1 → 3 → 7 days, product default)."
          : "Mastered schedule (5 → 14 → 30 days, product default).";
  }

  return {
    lessonId,
    isIllustrativeFixture,
    diagnosticScore,
    lessonQuizScore,
    teachBackScore,
    transferScore,
    deltaPoints,
    conceptsMastered: Array.from(masteredSet).map(labelConcept),
    misconceptionsDetected: adaptive?.misconceptionsDetected ?? [],
    misconceptionsCorrected: adaptive?.misconceptionsCorrected ?? [],
    remainingGaps: Array.from(remainingGapSet).map(labelConcept),
    recommendedBand,
    recommendedIntervalLabel,
    scoringFormula:
      "Diagnostic and Transfer use 3 deterministic questions each (33/67/100%). Post-instruction mastery averages available Teach-Back (0/33/67/100), 5-Q Quiz (%), and Transfer (%). Any incorrect quiz answer or <50 combined triggers immediate review.",
    honestCaveat: isIllustrativeFixture
      ? "Illustrative demonstration fixture only — NOT real student data or a scientific study."
      : "Based strictly on your local browser session. Deterministic rules and review intervals (0d / 1-3-7d / 5-14-30d) are proposed product defaults, not scientifically validated learning-outcome claims.",
  };
}

export const ILLUSTRATIVE_SAMPLE_IMPACT: LearningImpactReport = buildLearningImpactReport({
  lessonId: "linux-permissions-01",
  isIllustrativeFixture: true,
  adaptive: {
    lessonId: "linux-permissions-01",
    diagnosticScore: 33,
    diagnosticMasteredConcepts: ["rubric-rwx"],
    diagnosticGapConcepts: ["rubric-ugo", "rubric-chmod-640"],
    transferScore: 100,
    transferMasteredConcepts: ["rubric-rwx", "rubric-ugo", "rubric-chmod-640"],
    transferGapConcepts: [],
    misconceptionsDetected: ["chmod 777 is safe for private files"],
    misconceptionsCorrected: ["chmod 777 is safe for private files"],
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
  progress: {
    lessonId: "linux-permissions-01",
    lastTeachBackScore: 100,
    evaluationMode: "demo",
    evaluationTrust: "verified_builtin",
    lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
    review: {
      lessonId: "linux-permissions-01",
      band: "mastered",
      step: 0,
      lastScore: 100,
      lastQuizCorrect: true,
      reviewedAt: "2026-12-26T00:00:00.000Z",
      dueAt: "2026-12-31T00:00:00.000Z",
    },
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
});

export function getAdaptiveStageCopy(stage: "diagnostic" | "transfer"): {
  title: LocalizedText;
  subtitle: LocalizedText;
} {
  if (stage === "diagnostic") {
    return {
      title: {
        en: "Quick Diagnostic Pre-Check (3 Questions)",
        hi: "त्वरित डायग्नोस्टिक जाँच (3 प्रश्न)",
        te: "త్వరిత డయాగ్నస్టిక్ పరీక్ష (3 ప్రశ్నలు)",
      },
      subtitle: {
        en: "Pinpoint what you already know so the lesson highlights the exact concepts you need most.",
        hi: "जानें कि आप पहले से क्या समझते हैं ताकि पाठ सही बिंदुओं को हाईलाइट कर सके।",
        te: "మీకు ఇప్పటికే తెలిసిన అంశాలను గుర్తించి, పాఠం అవసరమైన అంశాలను హైలైట్ చేస్తుంది.",
      },
    };
  }
  return {
    title: {
      en: "Transfer Post-Assessment (3 New Scenarios)",
      hi: "ट्रांसफ़र पोस्ट-असेसमेंट (3 नए परिदृश्य)",
      te: "ట్రాన్స్‌ఫర్ పోస్ట్-అసెస్‌మెంట్ (3 కొత్త దృశ్యాలు)",
    },
    subtitle: {
      en: "Different real-world scenarios from the diagnostic and quiz — tests true understanding, not memorization.",
      hi: "डायग्नोस्टिक और क्विज़ से अलग वास्तविक परिदृश्य — रटने की नहीं, असली समझ की जाँच।",
      te: "డయాగ్నస్టిక్, క్విజ్ కంటే భిన్నమైన నిజజీవిత ప్రశ్నలు — కంఠస్థం కాదు, నిజమైన అవగాహన పరీక్ష.",
    },
  };
}
