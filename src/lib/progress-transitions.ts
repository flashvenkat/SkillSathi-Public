import { isCustomLessonId } from "@/lib/mastery-utils";
import { scheduleReview } from "@/lib/review";
import type {
  AdaptiveProgressRecord,
  LessonProgressRecord,
  QuizGradeResult,
  TeachBackEvaluation,
} from "@/lib/types";

function hasActiveMisconception(adaptive?: AdaptiveProgressRecord | null): boolean {
  return Boolean(
    adaptive?.misconceptionStates?.some((m) => m.status === "active")
  );
}

/**
 * Persists a Teach-Back result independently — even BEFORE the learner has taken the Quiz.
 * - Never fabricates a quiz pass when lastQuizResult is null.
 * - Recomputes review band when a quiz record already exists (no stale mastery!).
 * - Never penalizes unsupported offline Indic languages.
 */
export function applyTeachBackResult(input: {
  lessonId: string;
  evaluation: TeachBackEvaluation;
  currentRecord: LessonProgressRecord | undefined;
  adaptive?: AdaptiveProgressRecord | null;
  now?: Date;
}): LessonProgressRecord | null {
  const { lessonId, evaluation, currentRecord, adaptive, now = new Date() } = input;
  if (evaluation.evaluationStatus === "unsupported_language") {
    return null;
  }

  const nowIso = now.toISOString();
  const isCustom = isCustomLessonId(lessonId);
  const existingQuiz = currentRecord?.lastQuizResult ?? null;
  const activeMisc = hasActiveMisconception(adaptive);

  const review = existingQuiz
    ? (() => {
        const quizPercent = Math.round(
          (existingQuiz.correctCount / existingQuiz.totalQuestions) * 100
        );
        const combinedScore = Math.round((evaluation.score + quizPercent) / 2);
        return scheduleReview({
          lessonId,
          score: combinedScore,
          quizCorrect: existingQuiz.allCorrect && !activeMisc,
          previous: currentRecord?.review ?? null,
          now,
        });
      })()
    : {
        lessonId,
        band: "relearn" as const,
        step: 0,
        lastScore: evaluation.score,
        lastQuizCorrect: false,
        reviewedAt: nowIso,
        dueAt: nowIso,
      };

  return {
    lessonId,
    lastTeachBackScore: evaluation.score,
    lastTeachBackStatus: evaluation.evaluationStatus ?? "evaluated",
    evaluationMode: evaluation.isLive ? "live" : "demo",
    evaluationTrust: isCustom ? "custom_untrusted" : "verified_builtin",
    lastQuizResult: existingQuiz,
    review,
    updatedAt: nowIso,
  };
}

/**
 * Persists a Quiz result while preserving any previously saved Teach-Back score
 * (including across browser reloads where in-memory teachBackEval state is null).
 */
export function applyQuizResult(input: {
  lessonId: string;
  quizResult: QuizGradeResult;
  teachBackEval: TeachBackEvaluation | null;
  currentRecord: LessonProgressRecord | undefined;
  adaptive?: AdaptiveProgressRecord | null;
  now?: Date;
}): LessonProgressRecord {
  const {
    lessonId,
    quizResult,
    teachBackEval,
    currentRecord,
    adaptive,
    now = new Date(),
  } = input;

  const nowIso = now.toISOString();
  const isCustom = isCustomLessonId(lessonId);
  const usableTeachBackScore =
    teachBackEval && teachBackEval.evaluationStatus !== "unsupported_language"
      ? teachBackEval.score
      : (currentRecord?.lastTeachBackScore ?? null);

  const combinedScore =
    usableTeachBackScore !== null
      ? Math.round((usableTeachBackScore + quizResult.scorePercent) / 2)
      : quizResult.scorePercent;

  const activeMisc = hasActiveMisconception(adaptive);
  const nextReview = scheduleReview({
    lessonId,
    score: combinedScore,
    quizCorrect: quizResult.allCorrect && !activeMisc,
    previous: currentRecord?.review ?? null,
    now,
  });

  return {
    lessonId,
    lastTeachBackScore: usableTeachBackScore,
    lastTeachBackStatus:
      teachBackEval?.evaluationStatus ?? currentRecord?.lastTeachBackStatus ?? null,
    evaluationMode: teachBackEval
      ? teachBackEval.isLive
        ? "live"
        : "demo"
      : (currentRecord?.evaluationMode ?? null),
    evaluationTrust: isCustom ? "custom_untrusted" : "verified_builtin",
    lastQuizResult: {
      correctCount: quizResult.correctCount,
      totalQuestions: quizResult.totalQuestions,
      allCorrect: quizResult.allCorrect,
    },
    review: nextReview,
    updatedAt: nowIso,
  };
}
