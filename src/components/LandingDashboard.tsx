"use client";

import { ArrowRight, BookOpen, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import type { PlatformLanguage } from "@/lib/languages";
import { getPlatformUiStrings } from "@/lib/locales/platform-ui";
import { computeVerifiedMasterySummary, isCustomLessonId } from "@/lib/mastery-utils";
import type { Lesson, LocalProgressStore } from "@/lib/types";

interface LandingDashboardProps {
  lessons: Lesson[];
  language: PlatformLanguage;
  store: LocalProgressStore;
  resolveTitle: (lesson: Lesson) => string;
  resolveSummary: (lesson: Lesson) => string;
  onSelectLesson: (lessonId: string) => void;
}

export function LandingDashboard({
  lessons,
  language,
  store,
  resolveTitle,
  resolveSummary,
  onSelectLesson,
}: LandingDashboardProps) {
  const ui = getPlatformUiStrings(language);
  const copy = ui.dashboard;
  const summary = computeVerifiedMasterySummary(store);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-paper-border bg-paper-card p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {copy.heroTitle}
        </h2>
        <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-ink-muted">
          {copy.heroSubtitle}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">
              {copy.statsLessons}
            </p>
            <p className="mt-1 text-xl font-bold text-ink">{summary.builtinTotal}</p>
          </div>
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">
              {copy.statsStarted}
            </p>
            <p
              data-testid="verified-started-count"
              className="mt-1 text-xl font-bold text-terracotta"
            >
              {summary.builtinStarted}
            </p>
          </div>
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">
              {copy.statsMastered}
            </p>
            <p
              data-testid="verified-mastered-count"
              className="mt-1 text-xl font-bold text-forest"
            >
              {summary.builtinMastered}/{summary.builtinTotal}
            </p>
          </div>
        </div>
        {summary.customCount > 0 && (
          <p className="mt-3 text-xs text-ink-subtle">
            {ui.customExcludedNote} ({summary.customCount})
          </p>
        )}
      </section>

      <section aria-label={copy.statsLessons} className="grid gap-4 sm:grid-cols-3">
        {lessons.map((lesson) => {
          const record = store.lessons[lesson.id];
          const band = record?.review.band;
          const isCustom = isCustomLessonId(lesson.id);

          return (
            <article
              key={lesson.id}
              className="flex flex-col justify-between rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm transition-colors hover:border-terracotta-border"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-muted">
                  <span className="rounded-full bg-paper-muted px-2.5 py-0.5 text-ink">
                    {lesson.topic}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {lesson.estimatedMinutes}m
                  </span>
                </div>

                {isCustom && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-ochre-border bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    {ui.customUnverifiedBadge}
                  </p>
                )}

                <h3 className="mt-3 text-lg font-bold leading-snug text-ink">
                  {resolveTitle(lesson)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {resolveSummary(lesson)}
                </p>
              </div>

              <div className="mt-5 border-t border-paper-border pt-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  {record && band ? (
                    <>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          band === "mastered"
                            ? "text-forest"
                            : band === "consolidate"
                              ? "text-ochre"
                              : "text-terracotta"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {copy.bands[band]}
                      </span>
                      <span className="font-mono font-semibold text-ink">
                        {copy.scorePrefix} {record.review.lastScore}/100
                      </span>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-ink-subtle">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.notStarted}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
                >
                  <span>
                    {record ? copy.continueLesson : copy.startLesson}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
