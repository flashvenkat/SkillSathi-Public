"use client";

import { useEffect, useState } from "react";
import { BarChart3, BookOpenCheck, Check, Cpu, LayoutGrid, Sparkles, Wrench } from "lucide-react";
import { AdaptiveCheckPanel } from "@/components/AdaptiveCheckPanel";
import { FixMyMistakeLab } from "@/components/FixMyMistakeLab";
import { JudgeWalkthroughBar, type WalkthroughStepId } from "@/components/JudgeWalkthroughBar";
import { LandingDashboard } from "@/components/LandingDashboard";
import { LanguageSelector } from "@/components/LanguageSelector";
import { LessonViewer } from "@/components/LessonViewer";
import { ProgressDashboard } from "@/components/ProgressDashboard";
import { QuizPanel } from "@/components/QuizPanel";
import { StudyStudio } from "@/components/StudyStudio";
import { TeachBackPanel } from "@/components/TeachBackPanel";
import { V3LabPanel, type V3Tool } from "@/components/V3LabPanel";
import {
  applyMisconceptionEvaluation,
  buildAdaptivePlan,
  clearMisconceptionsByTransfer,
  startNewDiagnosticSession,
  type AdaptiveCheckResult,
} from "@/lib/adaptive/engine";
import { LANGUAGE_BY_CODE, type PlatformLanguage } from "@/lib/languages";
import { LESSONS } from "@/lib/lessons";
import {
  buildLocalizedLessonView,
  resolveLessonSummary,
  resolveLessonTitle,
} from "@/lib/locales/loader";
import {
  getPlatformUiStrings,
  isAiTranslatedLanguage,
  toCoreLanguage,
} from "@/lib/locales/platform-ui";
import { applyQuizResult, applyTeachBackResult } from "@/lib/progress-transitions";
import {
  createDefaultProgressStore,
  loadProgress,
  resetProgress,
  saveProgress,
  upsertAdaptiveProgress,
  upsertFixMyMistakeProgress,
  upsertLessonProgress,
} from "@/lib/storage";
import type {
  AdaptiveProgressRecord,
  Lesson,
  LocalProgressStore,
  QuizGradeResult,
  TeachBackEvaluation,
} from "@/lib/types";

type ActiveTab =
  | "dashboard"
  | "fix"
  | "studio"
  | "v3lab"
  | "diagnostic"
  | "learn"
  | "teachBack"
  | "quiz"
  | "transfer"
  | "progress";

export default function HomePage() {
  const [platformLanguage, setPlatformLanguage] = useState<PlatformLanguage>("en");
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    LESSONS[0]?.id ?? "linux-permissions-01"
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [studioSeed, setStudioSeed] = useState<{ title: string; markdown: string; version: number }>({
    title: "",
    markdown: "",
    version: 0,
  });
  const [store, setStore] = useState<LocalProgressStore>(() =>
    createDefaultProgressStore("en", "en")
  );
  const [customLessons, setCustomLessons] = useState<Lesson[]>([]);
  const [teachBackEval, setTeachBackEval] =
    useState<TeachBackEvaluation | null>(null);
  const [quizResult, setQuizResult] = useState<QuizGradeResult | null>(null);
  const [resetNotice, setResetNotice] = useState(false);
  const [v3InitialTool, setV3InitialTool] = useState<V3Tool>("dictate");
  const [remediationNote, setRemediationNote] = useState<string | null>(null);
  const [judgeTourOpen, setJudgeTourOpen] = useState(false);
  const [lastDiagnostic, setLastDiagnostic] = useState<AdaptiveCheckResult | null>(null);
  const [lastTransfer, setLastTransfer] = useState<AdaptiveCheckResult | null>(null);

  useEffect(() => {
    const loaded = loadProgress();
    setStore(loaded);
    setPlatformLanguage(loaded.platformLanguage ?? loaded.language);
  }, []);

  useEffect(() => {
    document.documentElement.lang = platformLanguage;
  }, [platformLanguage]);

  const allLessons = [...LESSONS, ...customLessons];
  const currentLesson =
    allLessons.find((l) => l.id === selectedLessonId) ?? LESSONS[0];

  if (!currentLesson) {
    return null;
  }

  const ui = getPlatformUiStrings(platformLanguage);
  const fontClass = LANGUAGE_BY_CODE[platformLanguage].fontClass;
  const lessonView = buildLocalizedLessonView(currentLesson, platformLanguage);
  const currentRecord = store.lessons[currentLesson.id];
  const currentAdaptive = store.adaptive?.[currentLesson.id] ?? null;
  const adaptivePlan = buildAdaptivePlan(
    currentLesson.id,
    currentAdaptive && currentAdaptive.diagnosticScore !== null
      ? {
          scorePercent: currentAdaptive.diagnosticScore,
          masteredConceptIds: currentAdaptive.diagnosticMasteredConcepts,
          gapConceptIds: currentAdaptive.diagnosticGapConcepts,
        }
      : null
  );
  const showAiTranslatedChip = isAiTranslatedLanguage(platformLanguage);

  function saveAdaptiveUpdate(
    updater: (prev: AdaptiveProgressRecord) => AdaptiveProgressRecord
  ) {
    const base: AdaptiveProgressRecord = currentAdaptive ?? {
      lessonId: currentLesson!.id,
      diagnosticScore: null,
      diagnosticMasteredConcepts: [],
      diagnosticGapConcepts: [],
      transferScore: null,
      transferMasteredConcepts: [],
      transferGapConcepts: [],
      misconceptionsDetected: [],
      misconceptionsCorrected: [],
      updatedAt: new Date().toISOString(),
    };
    const next = updater(base);
    const nextStore = upsertAdaptiveProgress({
      ...next,
      updatedAt: new Date().toISOString(),
    });
    setStore(nextStore);
  }

  function handleDiagnosticComplete(result: AdaptiveCheckResult) {
    setLastDiagnostic(result);
    // CRITICAL FIX: starting/completing a new diagnostic creates a new sessionId
    // and clears stale prior transfer results (archiving old attempts into history[]).
    setLastTransfer(null);
    const nextRecord = startNewDiagnosticSession(
      currentAdaptive,
      currentLesson!.id,
      result
    );
    const nextStore = upsertAdaptiveProgress(nextRecord);
    setStore(nextStore);
  }

  function handleTransferComplete(result: AdaptiveCheckResult) {
    setLastTransfer(result);
    saveAdaptiveUpdate((prev) => {
      const cleared = clearMisconceptionsByTransfer(prev, result.masteredConceptIds);
      return {
        ...cleared,
        transferScore: result.scorePercent,
        transferMasteredConcepts: result.masteredConceptIds,
        transferGapConcepts: result.gapConceptIds,
      };
    });
  }

  function handleHintUsed() {
    saveAdaptiveUpdate((prev) => ({
      ...prev,
      hintsUsed: (prev.hintsUsed ?? 0) + 1,
    }));
  }

  function handleMisconceptionEvent(event: {
    activeCode: string | null;
    activeCodes?: string[];
    activeLabel?: string;
    hasContradiction?: boolean;
    evaluationStatus?: "evaluated" | "insufficient_evidence" | "unsupported_language";
    explanationLength: number;
    evaluationScore: number;
    metRubricIds: string[];
  }) {
    saveAdaptiveUpdate((prev) => applyMisconceptionEvaluation(prev, event));
  }

  function handleTeachBackEvaluated(result: TeachBackEvaluation) {
    setTeachBackEval(result);
    const updatedRecord = applyTeachBackResult({
      lessonId: currentLesson!.id,
      evaluation: result,
      currentRecord,
      adaptive: currentAdaptive,
    });
    if (updatedRecord) {
      setStore(
        upsertLessonProgress(
          updatedRecord,
          toCoreLanguage(platformLanguage),
          undefined,
          platformLanguage
        )
      );
      setResetNotice(false);
    }
  }

  function handleJudgeJump(step: WalkthroughStepId) {
    if (step === "v3lab") {
      setV3InitialTool("matrix");
    }
    setActiveTab(step);
  }

  function handleLanguageChange(nextLang: PlatformLanguage) {
    setPlatformLanguage(nextLang);
    const updated: LocalProgressStore = {
      ...store,
      language: toCoreLanguage(nextLang),
      platformLanguage: nextLang,
    };
    setStore(updated);
    saveProgress(updated);
  }

  function navigateToTab(tab: ActiveTab) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        const mainEl = document.getElementById("main-content");
        mainEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 30);
    }
  }

  function handleSelectLesson(lessonId: string) {
    setSelectedLessonId(lessonId);
    setTeachBackEval(null);
    setQuizResult(null);
    setLastDiagnostic(null);
    setLastTransfer(null);
    navigateToTab("learn");
  }

  function handleLaunchCustomLesson(lesson: Lesson) {
    setCustomLessons((prev) => {
      const rest = prev.filter((l) => l.id !== lesson.id);
      return [lesson, ...rest];
    });
    setSelectedLessonId(lesson.id);
    setTeachBackEval(null);
    setQuizResult(null);
    setLastDiagnostic(null);
    setLastTransfer(null);
    setActiveTab("learn");
  }

  function handleQuizGraded(result: QuizGradeResult) {
    setQuizResult(result);
    const record = applyQuizResult({
      lessonId: currentLesson!.id,
      quizResult: result,
      teachBackEval,
      currentRecord,
      adaptive: currentAdaptive,
    });

    const nextStore = upsertLessonProgress(
      record,
      toCoreLanguage(platformLanguage),
      undefined,
      platformLanguage
    );
    setStore(nextStore);
    setResetNotice(false);
  }

  function handleReset() {
    const cleared = resetProgress();
    const preservedLangStore: LocalProgressStore = {
      ...cleared,
      language: toCoreLanguage(platformLanguage),
      platformLanguage,
    };
    saveProgress(preservedLangStore);
    setStore(preservedLangStore);
    setTeachBackEval(null);
    setQuizResult(null);
    setLastDiagnostic(null);
    setLastTransfer(null);
    setResetNotice(true);
  }

  type PrimaryNavId = "home" | "practice" | "studio" | "progress";
  const primaryActive: PrimaryNavId =
    activeTab === "dashboard"
      ? "home"
      : activeTab === "studio"
        ? "studio"
        : activeTab === "progress"
          ? "progress"
          : "practice";

  const isInLessonFlow =
    activeTab === "learn" ||
    activeTab === "teachBack" ||
    activeTab === "quiz" ||
    activeTab === "diagnostic" ||
    activeTab === "transfer";

  const primaryNav: { id: PrimaryNavId; label: string; target: ActiveTab }[] = [
    { id: "home", label: ui.dashboardTab === "Overview" ? "Home" : ui.dashboardTab, target: "dashboard" },
    { id: "practice", label: "Practice", target: "fix" },
    { id: "studio", label: ui.studioTab, target: "studio" },
    { id: "progress", label: "Progress", target: "progress" },
  ];

  const lessonStages: { id: ActiveTab; label: string }[] = [
    { id: "learn", label: ui.steps.learn },
    { id: "teachBack", label: ui.steps.teachBack },
    { id: "quiz", label: ui.steps.quiz },
    { id: "progress", label: ui.steps.progress },
  ];

  return (
    <div className={`min-h-screen overflow-x-hidden bg-paper text-ink ${fontClass}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-terracotta focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>
      <header className="border-b border-paper-border/80 bg-paper-card/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terracotta text-white transition-colors hover:bg-terracotta-hover sm:h-10 sm:w-10"
              aria-label="SkillSathi Home"
            >
              <BookOpenCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="whitespace-nowrap font-display text-lg font-semibold tracking-tight text-ink sm:text-2xl">
                  SkillSathi
                </h1>
                {showAiTranslatedChip && (
                  <span
                    data-testid="header-ai-translated-chip"
                    className="hidden rounded-full bg-ochre-soft px-2.5 py-0.5 text-[11px] font-medium text-ochre sm:inline-flex"
                  >
                    {ui.aiTranslatedBadge}
                  </span>
                )}
              </div>
              <p className="hidden truncate text-xs text-ink-muted sm:block">{ui.appTagline}</p>
            </div>
          </div>

          <LanguageSelector
            language={platformLanguage}
            label={ui.languageLabel}
            onChange={handleLanguageChange}
          />
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-7">
        {judgeTourOpen && (
          <JudgeWalkthroughBar
            currentTab={activeTab}
            onJump={handleJudgeJump}
            onClose={() => setJudgeTourOpen(false)}
          />
        )}

        {/* Compact 4-Destination Primary Navigation (single row at 320px–1920px, strictly 1 active state) */}
        <nav
          aria-label="Learning journey"
          data-testid="learning-journey-nav"
          className="mb-5 grid grid-cols-4 gap-1 border-b border-paper-border pb-2 sm:mb-6 sm:flex sm:items-center sm:gap-2 sm:pb-0"
        >
          {primaryNav.map((item) => {
            const active = primaryActive === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.target)}
                aria-current={active ? "step" : undefined}
                data-stage-state={active ? "active" : "pending"}
                className={`inline-flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg px-1.5 py-1.5 text-[11px] font-semibold transition-colors sm:flex-row sm:gap-1.5 sm:rounded-b-none sm:rounded-t-md sm:border-b-2 sm:px-4 sm:py-2.5 sm:text-sm ${
                  active
                    ? "bg-terracotta-soft text-terracotta sm:border-terracotta sm:bg-transparent"
                    : "text-ink-muted hover:bg-paper-muted/60 hover:text-ink sm:border-transparent sm:hover:border-paper-border sm:hover:bg-paper-muted/40"
                }`}
              >
                {item.id === "home" && (
                  <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {item.id === "practice" && (
                  <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {item.id === "studio" && (
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                {item.id === "progress" && (
                  <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Secondary Practice Mode Switcher (only inside Practice — keeps Progress clean!) */}
        {primaryActive === "practice" && (
          <div
            aria-label="Practice workspace modes"
            data-testid="practice-sub-nav"
            className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-paper-muted/65 p-1 sm:inline-flex sm:items-center sm:gap-1 sm:p-1.5"
          >
            <button
              type="button"
              onClick={() => setActiveTab("fix")}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-3.5 sm:text-sm ${
                activeTab === "fix"
                  ? "bg-paper-card text-terracotta shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Wrench className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden="true" />
              <span>Fix My Mistake</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab(isInLessonFlow ? activeTab : "learn")}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-3.5 sm:text-sm ${
                isInLessonFlow
                  ? "bg-paper-card text-terracotta shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <BookOpenCheck className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden="true" />
              <span>Lessons &amp; Labs</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("v3lab")}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors sm:gap-1.5 sm:px-3.5 sm:text-sm ${
                activeTab === "v3lab"
                  ? "bg-paper-card text-terracotta shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <Cpu className="hidden h-3.5 w-3.5 shrink-0 sm:block" aria-hidden="true" />
              <span>AI Lab</span>
            </button>
          </div>
        )}

        {/* Active Lesson Stage Stepper & Pill Selector when inside a lesson flow */}
        {isInLessonFlow && (
          <section aria-label="Lesson stages" className="mb-6 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5" data-testid="lesson-stage-stepper">
              {lessonStages.map((stage) => {
                const active = activeTab === stage.id;
                const completed =
                  !active &&
                  ((stage.id === "learn" && Boolean(teachBackEval || quizResult || currentRecord)) ||
                    (stage.id === "teachBack" && Boolean(teachBackEval || currentRecord?.lastTeachBackScore !== undefined && currentRecord?.lastTeachBackScore !== null)) ||
                    (stage.id === "quiz" && Boolean(quizResult || currentRecord?.lastQuizResult)) ||
                    (stage.id === "progress" && Boolean(currentRecord)));
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveTab(stage.id)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-terracotta text-white"
                        : completed
                          ? "bg-forest-soft text-forest hover:opacity-90"
                          : "bg-paper-card text-ink-muted hover:text-ink"
                    }`}
                  >
                    {completed && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                    <span>{stage.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                {ui.lessonsHeading}:
              </span>
              {allLessons.map((lesson) => {
                const active = lesson.id === currentLesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      setTeachBackEval(null);
                      setQuizResult(null);
                      setLastDiagnostic(null);
                      setLastTransfer(null);
                    }}
                    aria-pressed={active}
                    className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-medium transition-colors sm:text-sm ${
                      active
                        ? "border-terracotta bg-terracotta-soft text-terracotta"
                        : "border-paper-border bg-paper-card text-ink-muted hover:text-ink"
                    }`}
                  >
                    {resolveLessonTitle(lesson, platformLanguage)}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === "dashboard" && (
          <LandingDashboard
            lessons={allLessons}
            language={platformLanguage}
            store={store}
            resolveTitle={(lesson) => resolveLessonTitle(lesson, platformLanguage)}
            resolveSummary={(lesson) => resolveLessonSummary(lesson, platformLanguage)}
            onSelectLesson={handleSelectLesson}
            onOpenEvidence={() => {
              setV3InitialTool("matrix");
              setActiveTab("v3lab");
            }}
            onOpenStudio={() => setActiveTab("studio")}
            onOpenFixMistake={() => {
              setSelectedLessonId("linux-permissions-01");
              setActiveTab("fix");
            }}
            onStartJudgeTour={() => {
              setJudgeTourOpen(true);
              setActiveTab("diagnostic");
            }}
          />
        )}

        {activeTab === "fix" && (
          <FixMyMistakeLab
            language={platformLanguage}
            adaptive={store.adaptive?.["linux-permissions-01"] ?? null}
            savedState={store.fixMyMistake ?? null}
            onSaveState={(fixState) => {
              const nextStore = upsertFixMyMistakeProgress(fixState);
              setStore(nextStore);
            }}
            onHintUsed={() => {
              const prev = store.adaptive?.["linux-permissions-01"] ?? {
                lessonId: "linux-permissions-01",
                diagnosticScore: null,
                diagnosticMasteredConcepts: [],
                diagnosticGapConcepts: [],
                transferScore: null,
                transferMasteredConcepts: [],
                transferGapConcepts: [],
                misconceptionsDetected: [],
                misconceptionsCorrected: [],
                hintsUsed: 0,
                updatedAt: new Date().toISOString(),
              };
              const nextStore = upsertAdaptiveProgress({
                ...prev,
                hintsUsed: (prev.hintsUsed ?? 0) + 1,
                updatedAt: new Date().toISOString(),
              });
              setStore(nextStore);
            }}
            onTransferEvent={(passed, hintsOnTask) => {
              const prev = store.adaptive?.["linux-permissions-01"] ?? {
                lessonId: "linux-permissions-01",
                diagnosticScore: null,
                diagnosticMasteredConcepts: [],
                diagnosticGapConcepts: [],
                transferScore: null,
                transferMasteredConcepts: [],
                transferGapConcepts: [],
                misconceptionsDetected: [],
                misconceptionsCorrected: [],
                hintsUsed: 0,
                updatedAt: new Date().toISOString(),
              };
              const nextStore = upsertAdaptiveProgress({
                ...prev,
                transferScore: passed ? 100 : 0,
                transferMasteredConcepts: passed ? ["rubric-chmod-640"] : [],
                transferGapConcepts: passed ? [] : ["rubric-chmod-640"],
                hintsUsed: Math.max(prev.hintsUsed ?? 0, hintsOnTask),
                updatedAt: new Date().toISOString(),
              });
              setStore(nextStore);
            }}
            onOpenTeachBack={() => {
              setSelectedLessonId("linux-permissions-01");
              setActiveTab("teachBack");
            }}
            onOpenMastery={() => {
              setSelectedLessonId("linux-permissions-01");
              setActiveTab("progress");
            }}
          />
        )}

        {activeTab === "diagnostic" && (
          <AdaptiveCheckPanel
            key={`dx-${currentLesson.id}`}
            lessonId={currentLesson.id}
            stage="diagnostic"
            language={platformLanguage}
            existingResult={lastDiagnostic}
            onHintUsed={handleHintUsed}
            onComplete={handleDiagnosticComplete}
            onContinue={() => setActiveTab("learn")}
            continueLabel="Open Personalized Lesson"
          />
        )}

        {activeTab === "studio" && (
          <StudyStudio
            key={studioSeed.version}
            language={platformLanguage}
            initialTitle={studioSeed.title}
            initialMarkdown={studioSeed.markdown}
            onLaunchLesson={handleLaunchCustomLesson}
          />
        )}

        {activeTab === "v3lab" && (
          <V3LabPanel
            language={platformLanguage}
            initialTool={v3InitialTool}
            onOpenAppTab={(target) => setActiveTab(target)}
            onSendNotesToStudio={(title, markdown) => {
              setStudioSeed((prev) => ({ title, markdown, version: prev.version + 1 }));
              setActiveTab("studio");
            }}
          />
        )}

        {activeTab === "learn" && (
          <LessonViewer
            lessonView={lessonView}
            language={platformLanguage}
            remediationNote={remediationNote}
            onDismissRemediation={() => setRemediationNote(null)}
            adaptivePlan={adaptivePlan}
            onOpenDiagnostic={() => setActiveTab("diagnostic")}
            onContinue={() => setActiveTab("teachBack")}
          />
        )}

        {activeTab === "teachBack" && (
          <TeachBackPanel
            lessonView={lessonView}
            language={platformLanguage}
            evaluation={teachBackEval}
            onEvaluated={handleTeachBackEvaluated}
            onHintUsed={handleHintUsed}
            onMisconceptionEvent={handleMisconceptionEvent}
            onContinue={() => setActiveTab("quiz")}
            onRemediateInLab={(note) => {
              setRemediationNote(note);
              setActiveTab("learn");
              window.setTimeout(() => {
                document.getElementById("interactive-playground")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }, 80);
            }}
          />
        )}

        {activeTab === "quiz" && (
          <QuizPanel
            lessonView={lessonView}
            language={platformLanguage}
            gradeResult={quizResult}
            onGraded={handleQuizGraded}
            onTakeTransfer={() => setActiveTab("transfer")}
            onViewProgress={() => setActiveTab("progress")}
          />
        )}

        {activeTab === "transfer" && (
          <AdaptiveCheckPanel
            key={`tr-${currentLesson.id}-${currentAdaptive?.sessionId ?? "init"}`}
            lessonId={currentLesson.id}
            stage="transfer"
            language={platformLanguage}
            existingResult={lastTransfer}
            onHintUsed={handleHintUsed}
            onComplete={handleTransferComplete}
            onContinue={() => setActiveTab("progress")}
            continueLabel="View Learning Impact Report"
          />
        )}

        {activeTab === "progress" && (
          <ProgressDashboard
            language={platformLanguage}
            lessons={allLessons}
            store={store}
            record={currentRecord}
            activeLessonId={currentLesson.id}
            resolveTitle={(lesson) => resolveLessonTitle(lesson, platformLanguage)}
            onReset={handleReset}
            resetNotice={resetNotice}
            onActionNavigate={(targetTab, targetLessonId) => {
              if (targetLessonId) setSelectedLessonId(targetLessonId);
              setActiveTab(targetTab);
            }}
          />
        )}
      </main>
    </div>
  );
}
