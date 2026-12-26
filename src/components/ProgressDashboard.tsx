"use client";

import type { PlatformLanguage } from "@/lib/languages";
import { getPlatformUiStrings, toIntlLocale } from "@/lib/locales/platform-ui";
import { computeVerifiedMasterySummary, isCustomLessonId } from "@/lib/mastery-utils";
import type {
  Lesson,
  LessonProgressRecord,
  LocalProgressStore,
} from "@/lib/types";

interface ProgressDashboardProps {
  language: PlatformLanguage;
  lessons: Lesson[];
  store: LocalProgressStore;
  record: LessonProgressRecord | undefined;
  resolveTitle: (lesson: Lesson) => string;
  onReset: () => void;
  resetNotice: boolean;
  onActionNavigate?: (tab: "learn" | "teachBack" | "quiz", lessonId?: string) => void;
}

export function ProgressDashboard({
  language,
  lessons,
  store,
  record,
  resolveTitle,
  onReset,
  resetNotice,
  onActionNavigate,
}: ProgressDashboardProps) {
  const fullUi = getPlatformUiStrings(language);
  const ui = fullUi.progress;
  const ml = fullUi.masteryBreakdown;
  const summary = computeVerifiedMasterySummary(store);

  function formatDue(rec: LessonProgressRecord): string {
    if (rec.review.band === "relearn") return ui.immediateReview;
    return new Date(rec.review.dueAt).toLocaleDateString(toIntlLocale(language), {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-ink">{ui.heading}</h2>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-paper-border bg-paper px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-terracotta hover:text-terracotta"
          >
            {ui.resetButton}
          </button>
        </div>

        <p className="mt-2 text-xs font-medium text-ink-muted">
          {fullUi.dashboard.statsMastered}:{" "}
          <strong className="text-forest">
            {summary.builtinMastered}/{summary.builtinTotal}
          </strong>
          {summary.customCount > 0 ? ` • ${fullUi.customExcludedNote}` : ""}
        </p>

        {resetNotice && (
          <p
            role="status"
            className="mt-3 rounded-lg border border-forest-border bg-forest-soft px-3.5 py-2 text-xs font-medium text-forest"
          >
            {ui.resetConfirm}
          </p>
        )}

        {!record ? (
          <p className="mt-4 text-sm text-ink-muted">{ui.noProgress}</p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-paper-border bg-paper p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                  {ui.bandLabel}
                </p>
                <span className="rounded-full border border-ochre-border bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre">
                  {record.evaluationTrust === "custom_untrusted" || isCustomLessonId(record.lessonId)
                    ? fullUi.customUnverifiedBadge
                    : record.evaluationMode === "live"
                      ? ml.liveEvaluated
                      : ml.demoDerived}
                </span>
              </div>
              <p className="mt-1 text-base font-bold text-ink">
                {ui.bands[record.review.band]}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {ui.stepLabel(record.review.step)}
              </p>
            </div>

            <div className="rounded-lg border border-paper-border bg-paper p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                {ui.nextReviewLabel}
              </p>
              <p className="mt-1 text-base font-bold text-terracotta">
                {formatDue(record)}
              </p>
            </div>

            <div className="rounded-lg border border-paper-border bg-paper p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                {ui.lastScoreLabel}
              </p>
              <p className="mt-1 text-base font-bold text-ink">
                {record.review.lastScore}/100
              </p>
            </div>

            <div className="rounded-lg border border-paper-border bg-paper p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                {ui.quizScoreLabel}
              </p>
              <p className="mt-1 text-base font-bold text-ink">
                {record.lastQuizResult
                  ? `${record.lastQuizResult.correctCount}/${record.lastQuizResult.totalQuestions}`
                  : "—"}
              </p>
            </div>
          </div>
        )}

        {/* Actionable Personalized Revision Recommendations */}
        {record && onActionNavigate && (
          <div
            data-testid="revision-actions-panel"
            className="mt-5 rounded-xl border border-terracotta-border bg-terracotta-soft/40 p-4"
          >
            <p className="text-xs font-bold uppercase tracking-wide text-terracotta">
              Recommended Next Action
            </p>
            <p className="mt-1 text-sm text-ink">
              {record.review.band === "relearn"
                ? "Immediate review recommended — revisit the lesson or retry the step where points were missed."
                : record.review.band === "consolidate"
                  ? "Good progress! Strengthen your explanation and aim for 5/5 on the quiz to reach Mastered."
                  : "Mastered! Revisit before your scheduled review date to lock in long-term retention."}
              {record.lastQuizResult &&
                record.lastQuizResult.correctCount < record.lastQuizResult.totalQuestions && (
                  <span className="ml-1 font-semibold">
                    ({record.lastQuizResult.totalQuestions - record.lastQuizResult.correctCount} quiz question(s) to revisit.)
                  </span>
                )}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onActionNavigate("learn", record.lessonId)}
                className="rounded-lg border border-paper-border bg-paper-card px-3.5 py-2 text-xs font-semibold text-ink hover:border-terracotta hover:text-terracotta"
              >
                Review Micro-Lesson
              </button>
              <button
                type="button"
                onClick={() => onActionNavigate("teachBack", record.lessonId)}
                className="rounded-lg border border-terracotta bg-paper-card px-3.5 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                Retry Teach-Back
              </button>
              <button
                type="button"
                onClick={() => onActionNavigate("quiz", record.lessonId)}
                className="rounded-lg bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
              >
                Retake Quiz
              </button>
            </div>
          </div>
        )}

        {/* All-skills mastery overview with real visual progress bars */}
        <div className="mt-6 border-t border-paper-border pt-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
            {ml.skillOverview}
          </h3>
          <div className="mt-3 space-y-3">
            {lessons.map((lesson) => {
              const rec = store.lessons[lesson.id];
              const pct = rec ? rec.review.lastScore : 0;
              const isCustom = isCustomLessonId(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="rounded-lg border border-paper-border bg-paper px-4 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-ink">
                      {resolveTitle(lesson)}{" "}
                      {isCustom && (
                        <span className="ml-1 rounded-full border border-ochre-border bg-ochre-soft px-2 py-0.5 text-[10px] font-semibold text-ochre">
                          {fullUi.customUnverifiedBadge}
                        </span>
                      )}
                    </span>
                    {rec ? (
                      <span className="text-xs font-semibold text-terracotta">
                        {ui.bands[rec.review.band]} • {rec.review.lastScore}/100 •{" "}
                        {formatDue(rec)}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-subtle">
                        {ml.notStarted}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-paper-muted">
                    <div
                      className={`h-full rounded-full ${
                        isCustom
                          ? "bg-ochre"
                          : rec?.review.band === "mastered"
                            ? "bg-forest"
                            : "bg-terracotta"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {rec && (
                    <p className="mt-2 text-[11px] text-ink-subtle">
                      Explainable rule: Teach-Back{" "}
                      <strong>
                        {rec.lastTeachBackScore !== null ? `${rec.lastTeachBackScore}/100` : "skipped"}
                      </strong>{" "}
                      + Quiz{" "}
                      <strong>
                        {rec.lastQuizResult
                          ? `${rec.lastQuizResult.correctCount}/${rec.lastQuizResult.totalQuestions}`
                          : "—"}
                      </strong>{" "}
                      →{" "}
                      {rec.review.band === "relearn"
                        ? "Immediate review (<50 combined or any wrong quiz answer)."
                        : rec.review.band === "consolidate"
                          ? "1→3→7 day schedule (50–79.99 combined with 5/5 quiz)."
                          : "5→14→30 day schedule (80–100 combined with 5/5 quiz)."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-5 rounded-lg border border-paper-border bg-paper-muted px-3.5 py-2.5 text-xs text-ink-muted">
          {ui.defaultIntervalsNote}
        </p>
      </section>
    </div>
  );
}
