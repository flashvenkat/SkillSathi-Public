"use client";

import { useEffect, useState } from "react";
import { BookOpenCheck, Check, LayoutGrid } from "lucide-react";
import { LandingDashboard } from "@/components/LandingDashboard";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LessonViewer } from "@/components/LessonViewer";
import { ProgressDashboard } from "@/components/ProgressDashboard";
import { QuizPanel } from "@/components/QuizPanel";
import { TeachBackPanel } from "@/components/TeachBackPanel";
import { LESSONS } from "@/lib/lessons";
import { scheduleReview } from "@/lib/review";
import {
  createDefaultProgressStore,
  loadProgress,
  resetProgress,
  saveProgress,
  upsertLessonProgress,
} from "@/lib/storage";
import type {
  Language,
  LessonProgressRecord,
  LocalProgressStore,
  QuizGradeResult,
  TeachBackEvaluation,
} from "@/lib/types";
import { UI_STRINGS } from "@/lib/ui-strings";

type ActiveTab = "dashboard" | "learn" | "teachBack" | "quiz" | "progress";

const DASHBOARD_TAB_LABELS: Record<Language, string> = {
  en: "Overview",
  hi: "डैशबोर्ड",
  te: "డ్యాష్‌బోర్డ్",
};

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("en");
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    LESSONS[0]?.id ?? "linux-permissions-01"
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [store, setStore] = useState<LocalProgressStore>(() =>
    createDefaultProgressStore("en")
  );
  const [teachBackEval, setTeachBackEval] =
    useState<TeachBackEvaluation | null>(null);
  const [quizResult, setQuizResult] = useState<QuizGradeResult | null>(null);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    setStore(loaded);
    setLanguage(loaded.language);
  }, []);

  const currentLesson =
    LESSONS.find((l) => l.id === selectedLessonId) ?? LESSONS[0];

  if (!currentLesson) {
    return null;
  }

  const ui = UI_STRINGS[language];
  const currentRecord = store.lessons[currentLesson.id];

  function handleLanguageChange(nextLang: Language) {
    setLanguage(nextLang);
    const updated: LocalProgressStore = {
      ...store,
      language: nextLang,
    };
    setStore(updated);
    saveProgress(updated);
  }

  function handleSelectLesson(lessonId: string) {
    setSelectedLessonId(lessonId);
    setTeachBackEval(null);
    setQuizResult(null);
    setActiveTab("learn");
  }

  function handleQuizGraded(result: QuizGradeResult) {
    setQuizResult(result);
    const combinedScore = teachBackEval
      ? Math.round((teachBackEval.score + result.scorePercent) / 2)
      : result.scorePercent;

    const now = new Date();
    const nextReview = scheduleReview({
      lessonId: currentLesson!.id,
      score: combinedScore,
      quizCorrect: result.allCorrect,
      previous: currentRecord?.review ?? null,
      now,
    });

    const record: LessonProgressRecord = {
      lessonId: currentLesson!.id,
      lastTeachBackScore: teachBackEval?.score ?? null,
      evaluationMode: teachBackEval ? (teachBackEval.isLive ? "live" : "demo") : null,
      lastQuizResult: {
        correctCount: result.correctCount,
        totalQuestions: result.totalQuestions,
        allCorrect: result.allCorrect,
      },
      review: nextReview,
      updatedAt: now.toISOString(),
    };

    const nextStore = upsertLessonProgress(record, language);
    setStore(nextStore);
    setResetNotice(false);
  }

  function handleReset() {
    const cleared = resetProgress();
    const preservedLangStore: LocalProgressStore = {
      ...cleared,
      language,
    };
    saveProgress(preservedLangStore);
    setStore(preservedLangStore);
    setTeachBackEval(null);
    setQuizResult(null);
    setResetNotice(true);
  }

  const tabs: { id: ActiveTab; label: string }[] = [
    { id: "dashboard", label: DASHBOARD_TAB_LABELS[language] },
    { id: "learn", label: ui.steps.learn },
    { id: "teachBack", label: ui.steps.teachBack },
    { id: "quiz", label: ui.steps.quiz },
    { id: "progress", label: ui.steps.progress },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-paper text-ink">
      <header className="border-b border-paper-border bg-paper-card">
        <div className="mx-auto flex max-w-5xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta text-white shadow-sm"
              aria-label="SkillSathi Home"
            >
              <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-ink">
                  SkillSathi
                </h1>
                <span className="rounded-full border border-terracotta-border bg-terracotta-soft px-2.5 py-0.5 text-xs font-medium text-terracotta">
                  {ui.hackathonBadge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">{ui.appTagline}</p>
            </div>
          </div>

          <LanguageSelector
            language={language}
            label={ui.languageLabel}
            onChange={handleLanguageChange}
          />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Learning Journey Navigation */}
        <nav
          aria-label="Learning journey"
          className="mb-5 grid grid-cols-2 gap-1.5 sm:mb-6 sm:grid-cols-5 sm:gap-2"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const completed =
              !active &&
              ((tab.id === "learn" && Boolean(teachBackEval || quizResult || currentRecord)) ||
                (tab.id === "teachBack" && Boolean(teachBackEval)) ||
                (tab.id === "quiz" && Boolean(quizResult || currentRecord?.lastQuizResult)) ||
                (tab.id === "progress" && Boolean(currentRecord)));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={active ? "step" : undefined}
                data-stage-state={active ? "active" : completed ? "completed" : "pending"}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors sm:px-3 sm:py-2.5 sm:text-sm ${
                  active
                    ? "border-terracotta bg-terracotta text-white shadow-sm"
                    : completed
                      ? "border-forest-border bg-forest-soft/60 text-forest hover:border-forest"
                      : "border-paper-border bg-paper-card text-ink-muted hover:border-ink-subtle hover:text-ink"
                }`}
              >
                {tab.id === "dashboard" && (
                  <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                {completed && (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Lesson Pill Selector when inside a lesson flow */}
        {activeTab !== "dashboard" && (
          <section aria-label={ui.lessonsHeading} className="mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                {ui.lessonsHeading}:
              </span>
              {LESSONS.map((lesson) => {
                const active = lesson.id === currentLesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      setTeachBackEval(null);
                      setQuizResult(null);
                    }}
                    aria-pressed={active}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                      active
                        ? "border-terracotta bg-terracotta-soft text-terracotta"
                        : "border-paper-border bg-paper-card text-ink-muted hover:text-ink"
                    }`}
                  >
                    {lesson.title[language]}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === "dashboard" && (
          <LandingDashboard
            lessons={LESSONS}
            language={language}
            store={store}
            onSelectLesson={handleSelectLesson}
          />
        )}

        {activeTab === "learn" && (
          <LessonViewer
            lesson={currentLesson}
            language={language}
            onContinue={() => setActiveTab("teachBack")}
          />
        )}

        {activeTab === "teachBack" && (
          <TeachBackPanel
            lesson={currentLesson}
            language={language}
            evaluation={teachBackEval}
            onEvaluated={setTeachBackEval}
            onContinue={() => setActiveTab("quiz")}
          />
        )}

        {activeTab === "quiz" && (
          <QuizPanel
            lesson={currentLesson}
            language={language}
            gradeResult={quizResult}
            onGraded={handleQuizGraded}
            onViewProgress={() => setActiveTab("progress")}
          />
        )}

        {activeTab === "progress" && (
          <ProgressDashboard
            language={language}
            lessons={LESSONS}
            store={store}
            record={currentRecord}
            onReset={handleReset}
            resetNotice={resetNotice}
          />
        )}
      </main>
    </div>
  );
}
