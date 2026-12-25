"use client";

import type {
  Language,
  Lesson,
  LessonProgressRecord,
  LocalProgressStore,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/ui-strings";

interface ProgressDashboardProps {
  language: Language;
  lessons: Lesson[];
  store: LocalProgressStore;
  record: LessonProgressRecord | undefined;
  onReset: () => void;
  resetNotice: boolean;
}

const MASTERY_LABELS: Record<
  Language,
  {
    skillOverview: string;
    demoDerived: string;
    liveEvaluated: string;
    notStarted: string;
  }
> = {
  en: {
    skillOverview: "Skill Mastery Breakdown",
    demoDerived: "Demo-derived",
    liveEvaluated: "Live Sarvam AI",
    notStarted: "Not started",
  },
  hi: {
    skillOverview: "कौशल दक्षता विवरण",
    demoDerived: "डेमो-आधारित",
    liveEvaluated: "लाइव Sarvam AI",
    notStarted: "शुरू नहीं हुआ",
  },
  te: {
    skillOverview: "నైపుణ్య పురోగతి వివరాలు",
    demoDerived: "డెమో ఆధారితం",
    liveEvaluated: "లైవ్ Sarvam AI",
    notStarted: "ప్రారంభించలేదు",
  },
};

export function ProgressDashboard({
  language,
  lessons,
  store,
  record,
  onReset,
  resetNotice,
}: ProgressDashboardProps) {
  const ui = UI_STRINGS[language].progress;
  const ml = MASTERY_LABELS[language];

  function formatDue(rec: LessonProgressRecord): string {
    if (rec.review.band === "relearn") return ui.immediateReview;
    return new Date(rec.review.dueAt).toLocaleDateString(
      language === "hi" ? "hi-IN" : language === "te" ? "te-IN" : "en-IN",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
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
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                  {ui.bandLabel}
                </p>
                <span className="rounded-full border border-ochre-border bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre">
                  {record.evaluationMode === "live"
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

        {/* All-skills mastery overview with real visual progress bars */}
        <div className="mt-6 border-t border-paper-border pt-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
            {ml.skillOverview}
          </h3>
          <div className="mt-3 space-y-3">
            {lessons.map((lesson) => {
              const rec = store.lessons[lesson.id];
              const pct = rec ? rec.review.lastScore : 0;
              return (
                <div
                  key={lesson.id}
                  className="rounded-lg border border-paper-border bg-paper px-4 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-ink">
                      {lesson.title[language]}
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
                        rec?.review.band === "mastered"
                          ? "bg-forest"
                          : "bg-terracotta"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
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
