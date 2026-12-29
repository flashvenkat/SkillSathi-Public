"use client";

import { useState } from "react";
import {
  buildLearningImpactReport,
  ILLUSTRATIVE_SAMPLE_IMPACT,
  type MasteryTier,
} from "@/lib/adaptive/engine";
import { buildProveYourMasterySummary } from "@/lib/adaptive/mastery-evidence";
import {
  buildSevenDayRevisionPlan,
  formatRevisionPlanMarkdown,
  type ExportAchievementSummary,
} from "@/lib/adaptive/revision-planner";
import { formatMisconceptionLabel } from "@/lib/misconception-labels";
import type { ManagedPlanResult } from "@/lib/sarvam/managed-agents";

const MASTERY_TIER_META: Record<MasteryTier, { label: string; style: string }> = {
  not_started: { label: "Not Started", style: "border-paper-border bg-paper-muted text-ink-muted" },
  lesson_viewed: { label: "Diagnosed · Studying", style: "border-ochre-border bg-ochre-soft text-ochre" },
  developing: { label: "In Progress · Developing", style: "border-ochre-border bg-ochre-soft text-ochre" },
  assisted_correct: { label: "Assisted (Hints Used)", style: "border-terracotta-border bg-terracotta-soft text-terracotta" },
  independent_mastery: { label: "Independent Mastery", style: "border-forest-border bg-forest-soft text-forest" },
  retained_scheduled: { label: "Retained (Scheduled)", style: "border-forest bg-forest text-white" },
};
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
  activeLessonId: string;
  resolveTitle: (lesson: Lesson) => string;
  onReset: () => void;
  resetNotice: boolean;
  onActionNavigate?: (
    tab: "diagnostic" | "learn" | "teachBack" | "quiz" | "transfer",
    lessonId?: string
  ) => void;
}

export function ProgressDashboard({
  language,
  lessons,
  store,
  record,
  activeLessonId,
  resolveTitle,
  onReset,
  resetNotice,
  onActionNavigate,
}: ProgressDashboardProps) {
  const fullUi = getPlatformUiStrings(language);
  const ui = fullUi.progress;
  const ml = fullUi.masteryBreakdown;
  const summary = computeVerifiedMasterySummary(store);
  const [showSampleFixture, setShowSampleFixture] = useState(false);

  const realImpact = buildLearningImpactReport({
    lessonId: activeLessonId,
    adaptive: store.adaptive?.[activeLessonId] ?? null,
    progress: record ?? null,
    isIllustrativeFixture: false,
  });
  const impact = showSampleFixture ? ILLUSTRATIVE_SAMPLE_IMPACT : realImpact;
  const revisionPlan = buildSevenDayRevisionPlan({
    lessonId: activeLessonId,
    adaptive: store.adaptive?.[activeLessonId] ?? null,
    progress: record ?? null,
  });
  const [showRevisionPlan, setShowRevisionPlan] = useState(false);
  const [coworkResult, setCoworkResult] = useState<ManagedPlanResult | null>(null);
  const [coworkPref, setCoworkPref] = useState("");
  const [coworkLoading, setCoworkLoading] = useState(false);
  const [coworkError, setCoworkError] = useState<string | null>(null);
  const activePlan = coworkResult?.plan ?? revisionPlan;
  const proveSummary = buildProveYourMasterySummary({
    lessonId: activeLessonId,
    adaptive: store.adaptive?.[activeLessonId] ?? null,
    progress: record ?? null,
    hasGeneratedPlan: Boolean(coworkResult),
  });
  const tierMeta = MASTERY_TIER_META[impact.masteryTier];
  const sessionHistory = showSampleFixture ? [] : (store.adaptive?.[activeLessonId]?.history ?? []);
  const isQuizPending = Boolean(
    record &&
      record.lastQuizResult === null &&
      record.lastTeachBackScore !== null &&
      record.lastTeachBackScore !== undefined
  );
  const statusBandLabel = !record
    ? ""
    : isQuizPending
      ? "In Progress — Quiz Pending"
      : ui.bands[record.review.band];
  const scoreCardLabel = isQuizPending ? "Teach-Back Only (Quiz Pending)" : ui.lastScoreLabel;

  async function handleGenerateCoworkPlan(overridePref?: string) {
    const preference = (overridePref ?? coworkPref).trim();
    if (overridePref !== undefined) {
      setCoworkPref(overridePref);
    }
    setCoworkLoading(true);
    setCoworkError(null);
    setShowRevisionPlan(true);
    try {
      const res = await fetch("/api/cowork/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: activeLessonId,
          language,
          preference: preference || undefined,
          sessionId: coworkResult?.sessionId ?? undefined,
          adaptive: store.adaptive?.[activeLessonId]
            ? {
                diagnosticScore: store.adaptive[activeLessonId]!.diagnosticScore,
                diagnosticGapConcepts: store.adaptive[activeLessonId]!.diagnosticGapConcepts,
                transferScore: store.adaptive[activeLessonId]!.transferScore,
                transferGapConcepts: store.adaptive[activeLessonId]!.transferGapConcepts,
                hintsUsed: store.adaptive[activeLessonId]!.hintsUsed ?? 0,
                misconceptionStates: (store.adaptive[activeLessonId]!.misconceptionStates ?? []).map(
                  (m) => ({ code: m.code, label: m.label, status: m.status })
                ),
              }
            : null,
          lastQuizResult: record?.lastQuizResult ?? null,
        }),
      });
      const data = (await res.json()) as ManagedPlanResult & { error?: string };
      if (!res.ok || !data.ok) {
        setCoworkError(data.error ?? "Unable to generate personalized study plan.");
        return;
      }
      setCoworkResult(data);
    } catch {
      setCoworkError("Network error while reaching the study planner.");
    } finally {
      setCoworkLoading(false);
    }
  }

  function togglePlanChip(chip: string) {
    const parts = coworkPref
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === chip.toLowerCase());
    const nextParts = exists
      ? parts.filter((p) => p.toLowerCase() !== chip.toLowerCase())
      : [...parts, chip];
    const combined = nextParts.join("; ");
    void handleGenerateCoworkPlan(combined);
  }

  function buildExportAchievement(): ExportAchievementSummary {
    const assisted =
      impact.hintsUsed > 0 ||
      proveSummary.verdict === "verified_assisted" ||
      impact.masteryTier === "assisted_correct";
    const independent =
      !assisted &&
      (proveSummary.verdict === "verified_independent" ||
        impact.masteryTier === "independent_mastery" ||
        impact.masteryTier === "retained_scheduled");
    const status: ExportAchievementSummary["status"] =
      proveSummary.verdict === "needs_remediation"
        ? "needs_remediation"
        : assisted &&
            (impact.transferScore === 100 || proveSummary.verdict === "verified_assisted")
          ? "assisted_hints_used"
          : independent
            ? "independent_verified"
            : proveSummary.verdict === "not_started"
              ? "not_started"
              : "in_progress";
    const label =
      status === "independent_verified"
        ? "Verified Independent Mastery"
        : status === "assisted_hints_used"
          ? "Assisted (Hints Used — Not Independent)"
          : status === "needs_remediation"
            ? "Needs Remediation (Misconception Active)"
            : status === "not_started"
              ? "Not Started"
              : "In Progress";
    return {
      status,
      label,
      assisted,
      independent,
      masteryTier: impact.masteryTier,
      hintsUsed: impact.hintsUsed,
      transferScore: impact.transferScore,
    };
  }

  function handleDownloadJsonPlan() {
    const achievementSummary = buildExportAchievement();
    const payload = JSON.stringify({ ...activePlan, achievementSummary }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `skillsathi-7day-plan-${activeLessonId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadMarkdownPlan() {
    const achievementSummary = buildExportAchievement();
    const md = formatRevisionPlanMarkdown(activePlan, achievementSummary);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `skillsathi-7day-plan-${activeLessonId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function formatDue(rec: LessonProgressRecord): string {
    if (rec.review.band === "relearn") return ui.immediateReview;
    return new Date(rec.review.dueAt).toLocaleDateString(toIntlLocale(language), {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-paper-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{ui.heading}</h2>
          <button
            type="button"
            onClick={onReset}
            className="min-h-[38px] rounded-xl bg-paper-muted px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-terracotta-soft hover:text-terracotta"
          >
            {ui.resetButton}
          </button>
        </div>

        <p className="mt-2 text-xs font-medium text-ink-muted">
          {fullUi.dashboard.statsMastered}:{" "}
          <strong className="text-forest">
            {summary.builtinMastered}/{summary.builtinTotal}
          </strong>
          {summary.builtinAssisted > 0 ? (
            <span className="ml-1.5 font-semibold text-ochre">
              • {summary.builtinAssisted} assisted (hints used)
            </span>
          ) : null}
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
              <p className="mt-1 text-base font-bold text-ink" data-testid="progress-band-label">
                {statusBandLabel}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {isQuizPending
                  ? "Complete the 5-Question Quiz to combine your score and schedule review."
                  : ui.stepLabel(record.review.step)}
              </p>
            </div>

            <div className="rounded-lg border border-paper-border bg-paper p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                {ui.nextReviewLabel}
              </p>
              <p
                className={`mt-1 text-base font-bold ${
                  isQuizPending ? "text-ochre" : "text-terracotta"
                }`}
              >
                {isQuizPending ? "Scheduled after Quiz" : formatDue(record)}
              </p>
            </div>

            <div className="rounded-lg border border-paper-border bg-paper p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-subtle">
                {scoreCardLabel}
              </p>
              <p className="mt-1 text-base font-bold text-ink">
                {isQuizPending
                  ? `${record.lastTeachBackScore}/100`
                  : `${record.review.lastScore}/100`}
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
              {isQuizPending
                ? "Great start on Teach-Back! Complete the 5-Question Quiz to combine your score and schedule revision."
                : record.review.band === "relearn"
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
                className="min-h-[40px] rounded-lg border border-paper-border bg-paper-card px-3.5 py-2 text-xs font-semibold text-ink hover:border-terracotta hover:text-terracotta"
              >
                Review Micro-Lesson
              </button>
              <button
                type="button"
                onClick={() => onActionNavigate("teachBack", record.lessonId)}
                className="min-h-[40px] rounded-lg border border-terracotta bg-paper-card px-3.5 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                Retry Teach-Back
              </button>
              <button
                type="button"
                onClick={() => onActionNavigate("quiz", record.lessonId)}
                className="min-h-[40px] rounded-lg bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
              >
                {isQuizPending ? "Complete 5-Q Quiz →" : "Retake Quiz"}
              </button>
            </div>
          </div>
        )}

        {/* Learning Impact Report (SkillSathi 4.0) */}
        <section
          data-testid="learning-impact-report"
          aria-label="Learning Impact Report"
          className="mt-6 rounded-xl border border-paper-border bg-paper p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-ink">Learning Impact Report</h3>
                <span
                  data-testid="impact-source-badge"
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    impact.isIllustrativeFixture
                      ? "border-ochre-border bg-ochre-soft text-ochre"
                      : "border-forest-border bg-forest-soft text-forest"
                  }`}
                >
                  {impact.isIllustrativeFixture
                    ? "Illustrative Sample — Not Real Learner Data"
                    : "Your Local Session"}
                </span>
                <span
                  data-testid="mastery-tier-badge"
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tierMeta.style}`}
                >
                  {tierMeta.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Compares your pre-instruction diagnostic against post-instruction quiz, teach-back, and new transfer scenarios in the same session.
              </p>
              {!impact.isIllustrativeFixture && (impact.attempts > 0 || impact.hintsUsed > 0) && (
                <p className="mt-1 text-[11px] text-ink-subtle">
                  Attempts: <strong className="text-ink">{impact.attempts}</strong> · Hints used:{" "}
                  <strong className="text-ink">{impact.hintsUsed}</strong>
                  {impact.sessionDurationSeconds !== null && (
                    <>
                      {" "}· Session: <strong className="text-ink">{impact.sessionDurationSeconds}s</strong>
                    </>
                  )}
                </p>
              )}
            </div>
            <button
              type="button"
              data-testid="toggle-sample-impact-btn"
              onClick={() => setShowSampleFixture((prev) => !prev)}
              className="rounded-lg border border-paper-border bg-paper-card px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-ochre hover:text-ochre"
            >
              {showSampleFixture ? "Back to My Session" : "Preview Illustrative Sample"}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-paper-border bg-paper-card p-3">
              <p className="text-[11px] font-medium text-ink-subtle">Diagnostic (Pre)</p>
              <p className="mt-1 font-mono text-lg font-bold text-ink">
                {impact.diagnosticScore !== null ? `${impact.diagnosticScore}%` : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-paper-border bg-paper-card p-3">
              <p className="text-[11px] font-medium text-ink-subtle">Teach-Back</p>
              <p className="mt-1 font-mono text-lg font-bold text-ink">
                {impact.teachBackScore !== null ? `${impact.teachBackScore}%` : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-paper-border bg-paper-card p-3">
              <p className="text-[11px] font-medium text-ink-subtle">5-Q Quiz</p>
              <p className="mt-1 font-mono text-lg font-bold text-ink">
                {impact.lessonQuizScore !== null ? `${impact.lessonQuizScore}%` : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-paper-border bg-paper-card p-3">
              <p className="text-[11px] font-medium text-ink-subtle">Transfer (Post)</p>
              <p className="mt-1 font-mono text-lg font-bold text-forest">
                {impact.transferScore !== null ? `${impact.transferScore}%` : "—"}
                {impact.deltaPoints !== null && (
                  <span
                    data-testid="impact-delta-badge"
                    className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      impact.deltaPoints > 0
                        ? "bg-forest-soft text-forest"
                        : impact.deltaPoints < 0
                          ? "bg-terracotta-soft text-terracotta"
                          : "bg-paper-muted text-ink-muted"
                    }`}
                  >
                    {impact.deltaPoints >= 0 ? `+${impact.deltaPoints}` : impact.deltaPoints} pts
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-forest-border bg-forest-soft/30 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-forest">
                Concepts Mastered
              </p>
              {impact.conceptsMastered.length > 0 ? (
                <ul className="mt-1.5 space-y-1 text-xs text-ink">
                  {impact.conceptsMastered.map((c) => (
                    <li key={c}>✓ {c}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-ink-muted">Complete Diagnostic or Transfer Check to populate.</p>
              )}
            </div>

            <div className="rounded-lg border border-terracotta-border bg-terracotta-soft/25 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-terracotta">
                Misconceptions Corrected
              </p>
              {impact.misconceptionsCorrected.length > 0 ? (
                <ul className="mt-1.5 space-y-1 text-xs text-ink">
                  {impact.misconceptionsCorrected.map((m) => (
                    <li key={m}>✓ {formatMisconceptionLabel(m)}</li>
                  ))}
                </ul>
              ) : impact.activeMisconceptions.length > 0 ? (
                <p className="mt-1.5 text-xs text-terracotta">
                  Active: {impact.activeMisconceptions.map(formatMisconceptionLabel).join(", ")} — retry Teach-Back or Transfer for the linked concept to clear.
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-ink-muted">None flagged yet (try Prism Check with chmod 777).</p>
              )}
            </div>

            <div className="rounded-lg border border-paper-border bg-paper-card p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                Remaining Gaps
              </p>
              {impact.remainingGaps.length > 0 ? (
                <ul className="mt-1.5 space-y-1 text-xs text-ink">
                  {impact.remainingGaps.map((g) => (
                    <li key={g}>○ {g}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-ink-muted">No open gaps recorded for this view.</p>
              )}
            </div>
          </div>

          {!showSampleFixture && onActionNavigate && (
            <div className="mt-3 flex flex-wrap gap-2">
              {realImpact.diagnosticScore === null && (
                <button
                  type="button"
                  onClick={() => onActionNavigate("diagnostic", activeLessonId)}
                  className="rounded-lg border border-terracotta-border bg-paper-card px-3 py-1.5 text-xs font-semibold text-terracotta hover:bg-terracotta-soft"
                >
                  Take Diagnostic Pre-Check →
                </button>
              )}
              {realImpact.transferScore === null && (
                <button
                  type="button"
                  onClick={() => onActionNavigate("transfer", activeLessonId)}
                  className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                >
                  Take Transfer Assessment →
                </button>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2 border-t border-paper-border pt-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="generate-cowork-plan-btn"
                disabled={coworkLoading}
                onClick={() => void handleGenerateCoworkPlan()}
                className="rounded-lg bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {coworkLoading ? "Planning..." : "Generate my personalized study plan"}
              </button>
              <button
                type="button"
                data-testid="toggle-revision-plan-btn"
                onClick={() => setShowRevisionPlan((prev) => !prev)}
                className="rounded-lg border border-forest-border bg-forest-soft px-3 py-2 text-xs font-semibold text-forest hover:border-forest"
              >
                {showRevisionPlan ? "Hide 7-Day Plan" : "Open 7-Day Plan"}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1.5 text-[11px] font-medium text-ink hover:border-terracotta hover:text-terracotta"
              >
                Print / PDF
              </button>
              <button
                type="button"
                onClick={handleDownloadJsonPlan}
                className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1.5 text-[11px] font-medium text-ink-muted hover:text-ink"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleDownloadMarkdownPlan}
                className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1.5 text-[11px] font-medium text-ink-muted hover:text-ink"
              >
                Export Markdown
              </button>
              <a
                href="/evidence/cowork-managed-agents-v71-verified.json"
                target="_blank"
                rel="noreferrer"
                className="rounded-md border border-forest-border bg-paper-card px-2.5 py-1.5 text-[11px] font-medium text-forest hover:bg-forest-soft"
              >
                Cowork Live Evidence ↗
              </a>
            </div>
          </div>

          {showRevisionPlan && (
            <div
              data-testid="seven-day-revision-plan"
              className="mt-4 rounded-xl border border-forest-border bg-paper-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-ink">
                  Personal 7-Day Revision Plan
                </h4>
                <span
                  data-testid="cowork-plan-source-badge"
                  className="rounded-full border border-forest-border bg-forest-soft px-2.5 py-0.5 text-[10px] font-semibold text-forest"
                >
                  {coworkResult?.source === "managed_agents_live"
                    ? "Sarvam Managed Agents (Live)"
                    : coworkResult?.source === "managed_agents_cached"
                      ? "Managed Agents (Cached)"
                      : "Offline Deterministic Plan · Zero PII"}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {[
                  "Only 15 minutes daily",
                  "Explain today's topic in Telugu",
                  "More practice with my weak concept",
                ].map((chip) => {
                  const selected = coworkPref
                    .split(";")
                    .map((s) => s.trim().toLowerCase())
                    .includes(chip.toLowerCase());
                  return (
                    <button
                      key={chip}
                      type="button"
                      aria-pressed={selected}
                      disabled={coworkLoading}
                      onClick={() => togglePlanChip(chip)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                        selected
                          ? "border-terracotta bg-terracotta-soft text-terracotta"
                          : "border-paper-border bg-paper text-ink hover:border-terracotta hover:text-terracotta"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleGenerateCoworkPlan();
                }}
                className="mt-2.5 flex flex-wrap gap-2"
              >
                <label htmlFor="cowork-pref-input" className="sr-only">
                  Adjust your study plan
                </label>
                <input
                  id="cowork-pref-input"
                  type="text"
                  maxLength={180}
                  value={coworkPref}
                  onChange={(e) => setCoworkPref(e.target.value)}
                  placeholder="Adjust plan (e.g., 15 minutes daily, Telugu explanations)"
                  className="min-w-0 flex-1 rounded-lg border border-paper-border bg-paper px-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus:border-terracotta"
                />
                <button
                  type="submit"
                  disabled={coworkLoading}
                  className="rounded-lg border border-forest bg-forest-soft px-3 py-1.5 text-xs font-semibold text-forest hover:bg-paper disabled:opacity-50"
                >
                  Adjust Plan
                </button>
              </form>
              {coworkError && (
                <p role="alert" className="mt-2 text-xs text-terracotta">
                  {coworkError}
                </p>
              )}
              {coworkResult && (
                <p className="mt-2 text-[11px] text-ink-subtle">
                  {coworkResult.notice} {coworkResult.languageNote}
                </p>
              )}

              <p className="mt-2 text-xs text-ink-muted">{activePlan.milestone}</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {activePlan.days.map((d) => (
                  <div
                    key={d.day}
                    className="rounded-lg border border-paper-border bg-paper p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-terracotta">
                        Day {d.day}: {d.title}
                      </p>
                      {"minutes" in d && typeof d.minutes === "number" && (
                        <span className="font-mono text-[10px] text-ink-subtle">
                          {d.minutes}m
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-semibold text-ink">{d.focusConcept}</p>
                    <p className="mt-1 text-ink-muted">{d.activity}</p>
                    <p className="mt-1 text-[11px] text-ink-subtle">Lab: {d.practiceLabTask}</p>
                    <p className="mt-1 text-[11px] text-forest">Goal: {d.goal}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prove Your Mastery — End-to-End Evidence Record (SkillSathi 7.0) */}
          <div
            data-testid="prove-your-mastery-panel"
            className="mt-4 rounded-xl border border-paper-border bg-paper-card p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-ink">Prove Your Mastery — Evidence Chain</h4>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                  proveSummary.verdict === "verified_independent"
                    ? "border-forest-border bg-forest-soft text-forest"
                    : proveSummary.verdict === "needs_remediation"
                      ? "border-terracotta-border bg-terracotta-soft text-terracotta"
                      : "border-ochre-border bg-ochre-soft text-ochre"
                }`}
              >
                {proveSummary.verdictLabel}
              </span>
            </div>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {proveSummary.stages.map((s) => (
                <li
                  key={s.id}
                  className={`rounded-lg border px-2.5 py-2 text-xs ${
                    s.status === "done"
                      ? "border-forest-border bg-forest-soft/30"
                      : s.status === "needs_attention"
                        ? "border-terracotta-border bg-terracotta-soft/25"
                        : "border-paper-border bg-paper"
                  }`}
                >
                  <p className="font-semibold text-ink">{s.label}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{s.evidence}</p>
                </li>
              ))}
            </ol>
            <p className="mt-2.5 text-[11px] text-ink-subtle">
              Understood initially: {proveSummary.initiallyUnderstood.length} · Corrected:{" "}
              {proveSummary.corrected.length} · Still needs practice:{" "}
              {proveSummary.stillNeedsPractice.length} · Hints used: {proveSummary.hintsUsed} · Source:{" "}
              {proveSummary.evaluationSource}
            </p>
          </div>

          {sessionHistory.length > 0 && (
            <div
              data-testid="session-history-panel"
              className="mt-4 rounded-lg border border-paper-border bg-paper-card p-3"
            >
              <p className="text-[11px] font-bold uppercase tracking-wide text-ink-subtle">
                Previous Session History ({sessionHistory.length})
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-ink-muted">
                {sessionHistory.slice(0, 5).map((h) => (
                  <li key={h.sessionId} className="flex flex-wrap justify-between gap-2">
                    <span>
                      {new Date(h.completedAt).toLocaleDateString(toIntlLocale(language), {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      · Pre {h.diagnosticScore !== null ? `${h.diagnosticScore}%` : "—"} → Post{" "}
                      {h.transferScore !== null ? `${h.transferScore}%` : "—"}
                    </span>
                    <span className="font-mono text-ink">
                      {h.deltaPoints !== null
                        ? `${h.deltaPoints >= 0 ? "+" : ""}${h.deltaPoints} pts`
                        : "incomplete"}{" "}
                      · {h.hintsUsed} hint(s)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-3 border-t border-paper-border pt-2.5 text-[11px] leading-relaxed text-ink-subtle">
            <strong className="text-ink-muted">Transparent rule:</strong> {impact.scoringFormula}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-subtle">
            <strong className="text-ink-muted">Disclosure:</strong> {impact.honestCaveat}
          </p>
        </section>

        {/* All-skills mastery overview with real visual progress bars */}
        <div className="mt-6 border-t border-paper-border pt-5">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-muted">
            {ml.skillOverview}
          </h3>
          <div className="mt-3 space-y-3">
            {lessons.map((lesson) => {
              const rec = store.lessons[lesson.id];
              const recQuizPending = Boolean(
                rec &&
                  rec.lastQuizResult === null &&
                  rec.lastTeachBackScore !== null &&
                  rec.lastTeachBackScore !== undefined
              );
              const pct = rec
                ? recQuizPending
                  ? 33
                  : rec.review.lastScore
                : 0;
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
                      <span
                        className={`text-xs font-semibold ${
                          recQuizPending
                            ? "text-ochre"
                            : rec.review.band === "mastered"
                              ? "text-forest"
                              : "text-terracotta"
                        }`}
                      >
                        {recQuizPending
                          ? `1/3 checks done (Quiz & Transfer pending) • Teach-Back ${rec.lastTeachBackScore}/100`
                          : `${ui.bands[rec.review.band]} • ${rec.review.lastScore}/100 • ${formatDue(rec)}`}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-subtle">
                        {ml.notStarted}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-paper-muted">
                    <div
                      data-testid={`skill-progress-bar-${lesson.id}`}
                      className={`h-full rounded-full ${
                        isCustom || recQuizPending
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
                      {!rec.lastQuizResult
                        ? "Teach-Back saved — complete the 5-Q Quiz to schedule spaced review."
                        : rec.review.band === "relearn"
                          ? "Immediate review (<50 combined, wrong quiz answer, or active misconception)."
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
