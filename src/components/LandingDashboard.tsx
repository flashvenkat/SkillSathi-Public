"use client";

import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { PlatformLanguage } from "@/lib/languages";
import {
  matrixToOctal,
  matrixToSymbolic,
  parseOctalMode,
  type PermissionMatrix,
} from "@/lib/linux-permissions-model";
import { getPlatformUiStrings, toCoreLanguage } from "@/lib/locales/platform-ui";
import { computeVerifiedMasterySummary, isCustomLessonId } from "@/lib/mastery-utils";
import { formatMisconceptionLabel } from "@/lib/misconception-labels";
import type { Lesson, LocalProgressStore } from "@/lib/types";

const HERO_EXTRA_COPY = {
  en: {
    step1Title: "Choose a language",
    step1Desc: "Learn in 10 Indian languages or English",
    step2Title: "Fix a real mistake",
    step2Desc: "Hands-on practice, zero risk",
    step3Title: "Prove mastery",
    step3Desc: "Fresh challenge and honest progress",
    spotEyebrow: "Interactive Preview · team-config.yaml",
    spotSub: "Tap the Owner and Team Group cards to give edit access to the owner (460 → 640).",
    spotBtn: "Open full lab",
    fullTrack: "Start full lesson track",
    uploadNotes: "Upload Study Notes",
    assistedLabel: "assisted (hints used)",
  },
  hi: {
    step1Title: "अपनी भाषा चुनें",
    step1Desc: "10 भारतीय भाषाओं या अंग्रेज़ी में सीखें",
    step2Title: "असली गलती सुधारें",
    step2Desc: "सुरक्षित अभ्यास, कोई जोखिम नहीं",
    step3Title: "समझ साबित करें",
    step3Desc: "नई चुनौती और ईमानदार रिकॉर्ड",
    spotEyebrow: "इंटरैक्टिव झलक · team-config.yaml",
    spotSub: "460 को 640 बनाने के लिए नीचे Owner और Team Group कार्ड दबाएँ।",
    spotBtn: "पूरा लैब खोलें",
    fullTrack: "पूरा पाठ्यक्रम खोलें",
    uploadNotes: "स्टडी नोट्स अपलोड करें",
    assistedLabel: "सहायता सहित (संकेत प्रयुक्त)",
  },
  te: {
    step1Title: "మీ భాషను ఎంచుకోండి",
    step1Desc: "10 భారతీయ భాషలు లేదా ఇంగ్లీష్‌లో నేర్చుకోండి",
    step2Title: "నిజమైన తప్పు సరిదిద్దండి",
    step2Desc: "సురక్షితమైన అభ్యాసం, ఎటువంటి ప్రమాదం లేదు",
    step3Title: "నైపుణ్యం నిరూపించండి",
    step3Desc: "కొత్త ఛాలెంజ్ & వాస్తవ రికార్డు",
    spotEyebrow: "ఇంటరాక్టివ్ ప్రివ్యూ · team-config.yaml",
    spotSub: "460 ను 640 గా మార్చడానికి క్రింది Owner మరియు Team Group కార్డులను తాకండి.",
    spotBtn: "పూర్తి ల్యాబ్ తెరవండి",
    fullTrack: "పూర్తి పాఠం ప్రారంభించండి",
    uploadNotes: "స్టడీ నోట్స్ అప్‌లోడ్ చేయండి",
    assistedLabel: "సహాయంతో (హింట్ ఉపయోగించబడింది)",
  },
} as const;

interface LandingDashboardProps {
  lessons: Lesson[];
  language: PlatformLanguage;
  store: LocalProgressStore;
  resolveTitle: (lesson: Lesson) => string;
  resolveSummary: (lesson: Lesson) => string;
  onSelectLesson: (lessonId: string) => void;
  onOpenEvidence?: () => void;
  onOpenStudio?: () => void;
  onOpenFixMistake?: () => void;
  onStartJudgeTour?: () => void;
}

function getRecommendedLesson(
  lessons: Lesson[],
  store: LocalProgressStore
): { lesson: Lesson; reason: "review_now" | "lowest_score" | "start_next" } | null {
  if (lessons.length === 0) return null;
  const builtin = lessons.filter((l) => !isCustomLessonId(l.id));
  const pool = builtin.length > 0 ? builtin : lessons;

  const needsReview = pool.find((l) => store.lessons[l.id]?.review.band === "relearn");
  if (needsReview) return { lesson: needsReview, reason: "review_now" };

  const unstarted = pool.find((l) => !store.lessons[l.id]);
  if (unstarted) return { lesson: unstarted, reason: "start_next" };

  const lowest = [...pool].sort(
    (a, b) => (store.lessons[a.id]?.review.lastScore ?? 100) - (store.lessons[b.id]?.review.lastScore ?? 100)
  )[0];
  return lowest ? { lesson: lowest, reason: "lowest_score" } : null;
}

export function LandingDashboard({
  lessons,
  language,
  store,
  resolveTitle,
  resolveSummary,
  onSelectLesson,
  onOpenEvidence,
  onOpenStudio,
  onOpenFixMistake,
  onStartJudgeTour,
}: LandingDashboardProps) {
  const ui = getPlatformUiStrings(language);
  const copy = ui.dashboard;
  const hx = HERO_EXTRA_COPY[toCoreLanguage(language)];
  const summary = computeVerifiedMasterySummary(store);
  const recommended = getRecommendedLesson(lessons, store);
  const builtinLessons = lessons.filter((l) => !isCustomLessonId(l.id));
  const customLessonsList = lessons.filter((l) => isCustomLessonId(l.id));
  const [previewMatrix, setPreviewMatrix] = useState<PermissionMatrix>(
    () => parseOctalMode("460")!
  );
  const previewOctal = matrixToOctal(previewMatrix);
  const previewSymbolic = matrixToSymbolic(previewMatrix);
  const previewFixed = previewOctal === "640";
  const previewSwapped = previewOctal === "460";

  return (
    <div className="space-y-9 sm:space-y-10">
      {/* Open editorial hero directly on parchment canvas — interactive chmod preview inside! */}
      <section className="pt-1 sm:pt-3">
        <div className="max-w-2xl">
          <h2 className="font-display text-[1.9rem] font-semibold leading-[1.15] tracking-tight text-ink sm:text-[2.65rem]">
            {copy.heroTitle}
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-ink-muted sm:text-base">
            {copy.heroSubtitle}
          </p>
        </div>

        {/* Personalized Next-Practice Prompt OR Interactive chmod 460 -> 640 Preview */}
        {(() => {
          const activeMiscEntry = Object.values(store.adaptive ?? {}).find((a) =>
            (a.misconceptionStates ?? []).some((m) => m.status === "active")
          );
          const rawActiveMiscLabel = activeMiscEntry?.misconceptionStates?.find(
            (m) => m.status === "active"
          )?.label;
          const activeMiscLabel = rawActiveMiscLabel
            ? formatMisconceptionLabel(rawActiveMiscLabel)
            : null;
          const assistedEntry = Object.values(store.adaptive ?? {}).find(
            (a) => (a.hintsUsed ?? 0) > 0 && a.transferScore === 100
          );

          if (activeMiscEntry && activeMiscLabel) {
            return (
              <div
                data-testid="personalized-next-prompt"
                className="mt-5 flex flex-col gap-4 rounded-2xl bg-terracotta-soft p-5 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">
                    Pick Up Where You Left Off
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-ink">
                    Ready to fix {activeMiscLabel}?
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    One short explanation clears this mistake and moves you closer to independent mastery.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="open-fix-mistake-cta"
                  onClick={onOpenFixMistake ?? (() => onSelectLesson(activeMiscEntry.lessonId))}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
                >
                  <span>Fix &amp; re-check now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          }

          if (assistedEntry) {
            return (
              <div
                data-testid="personalized-next-prompt"
                className="mt-5 flex flex-col gap-4 rounded-2xl bg-ochre-soft p-5 sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ochre">
                    Almost Independent
                  </p>
                  <p className="mt-1 font-display text-xl font-semibold text-ink">
                    You passed with hints — ready to try without support?
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Solving it with zero hints upgrades this skill to Verified Mastered.
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="open-fix-mistake-cta"
                  onClick={onOpenFixMistake ?? (() => onSelectLesson(assistedEntry.lessonId))}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
                >
                  <span>{hx.spotBtn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          }

          return onOpenFixMistake ? (
            <div
              data-testid="fix-mistake-spotlight"
              className="mt-5 grid gap-5 rounded-2xl bg-paper-card p-5 shadow-sm sm:mt-6 sm:p-6 lg:grid-cols-[1.15fr_1fr] lg:items-center"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-terracotta">
                  {hx.spotEyebrow}
                </p>
                <p className="mt-1.5 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                  Who can edit <span className="font-mono text-lg font-medium">team-config.yaml</span>?
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {hx.spotSub}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    data-testid="open-fix-mistake-cta"
                    onClick={onOpenFixMistake}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover"
                  >
                    <span>{hx.spotBtn}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {recommended && (
                    <button
                      type="button"
                      data-testid="recommended-next-cta"
                      onClick={() => onSelectLesson(recommended.lesson.id)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-terracotta underline-offset-4 hover:underline"
                    >
                      <Compass className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {recommended.reason === "review_now"
                          ? `Review: ${resolveTitle(recommended.lesson)}`
                          : recommended.reason === "lowest_score"
                            ? `Strengthen: ${resolveTitle(recommended.lesson)}`
                            : hx.fullTrack}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Functional zero-execution chmod preview (not decorative!) */}
              <div
                data-testid="home-chmod-preview"
                className={`rounded-xl p-4 transition-colors duration-200 ${
                  previewFixed
                    ? "bg-forest-soft/75 ring-1 ring-forest-border"
                    : "bg-paper ring-1 ring-paper-border"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-ink-muted">
                    $ chmod <strong data-testid="home-preview-octal" className={`text-sm font-bold ${previewFixed ? "text-forest" : "text-terracotta"}`}>{previewOctal}</strong> team-config.yaml
                  </span>
                  <span className="font-mono text-[11px] text-ink-subtle">
                    {previewSymbolic}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {(["owner", "group"] as const).map((role) => {
                    const hasWrite = previewMatrix[role].w;
                    return (
                      <button
                        key={role}
                        type="button"
                        data-testid={`home-preview-toggle-${role}-w`}
                        aria-pressed={hasWrite}
                        onClick={() =>
                          setPreviewMatrix((prev) => ({
                            ...prev,
                            [role]: { ...prev[role], w: !prev[role].w },
                          }))
                        }
                        className={`flex min-h-[48px] flex-col items-start justify-center rounded-lg px-3 py-2 text-left transition-all ${
                          hasWrite
                            ? role === "owner"
                              ? "bg-forest text-white shadow-sm"
                              : "bg-terracotta text-white shadow-sm"
                            : "bg-paper-card text-ink ring-1 ring-paper-border hover:ring-terracotta"
                        }`}
                      >
                        <span className="flex w-full items-center justify-between gap-1 text-[11px] font-medium opacity-85">
                          <span>{role === "owner" ? "Owner (u)" : "Team Group (g)"}</span>
                          <span className="text-[10px] underline-offset-2 opacity-80">tap</span>
                        </span>
                        <span className="text-xs font-semibold">
                          {hasWrite ? "Read + Edit (6)" : "Read only (4)"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p
                  role="status"
                  aria-live="polite"
                  data-testid="home-preview-status"
                  className={`mt-3 text-xs font-semibold ${
                    previewFixed ? "text-forest" : "text-terracotta"
                  }`}
                >
                  {previewFixed
                    ? "Fixed! Owner edits, team reads, others get no access."
                    : previewSwapped
                      ? "Owner & team are swapped — your team can overwrite your config."
                      : "Target is 640: owner Read + Edit, team Read only."}
                </p>
              </div>
            </div>
          ) : null;
        })()}

        {/* Secondary quiet link when Study Studio or personalized prompt needs lesson track access */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {onOpenStudio && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
            >
              <Sparkles className="h-4 w-4 text-terracotta" aria-hidden="true" />
              <span>{hx.uploadNotes}</span>
            </button>
          )}
        </div>

        {/* Quiet single-line learning journey & progress summary (replaces 6 nested boxes) */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-paper-border pt-4 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              {copy.statsLessons}: <strong className="font-semibold text-ink">{summary.builtinTotal}</strong>
            </span>
            <span>
              {copy.statsStarted}:{" "}
              <strong data-testid="verified-started-count" className="font-semibold text-terracotta">
                {summary.builtinStarted}
              </strong>
            </span>
            <span>
              {copy.statsMastered}:{" "}
              <strong data-testid="verified-mastered-count" className="font-semibold text-forest">
                {summary.builtinMastered}/{summary.builtinTotal}
              </strong>
              {summary.builtinAssisted > 0 && (
                <span data-testid="verified-assisted-note" className="ml-1.5 font-semibold text-ochre">
                  + {summary.builtinAssisted} {hx.assistedLabel}
                </span>
              )}
            </span>
          </div>
          <span className="text-ink-subtle">
            {hx.step1Title} → {hx.step2Title} → {hx.step3Title}
          </span>
        </div>
        {summary.customCount > 0 && (
          <p className="mt-2 text-xs text-ink-subtle">
            {ui.customExcludedNote} ({summary.customCount})
          </p>
        )}
      </section>

      <section aria-label={copy.statsLessons} className="grid gap-5 sm:grid-cols-3">
        {builtinLessons.map((lesson) => {
          const record = store.lessons[lesson.id];
          const band = record?.review.band;
          const isCustom = isCustomLessonId(lesson.id);

          return (
            <article
              key={lesson.id}
              className="flex flex-col justify-between rounded-2xl bg-paper-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-subtle">
                  <span>{lesson.topic}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {lesson.estimatedMinutes}m
                  </span>
                </div>

                {isCustom && (
                  <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    {ui.customUnverifiedBadge}
                  </p>
                )}

                <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink">
                  {resolveTitle(lesson)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {resolveSummary(lesson)}
                </p>
              </div>

              <div className="mt-6 border-t border-paper-border/70 pt-4">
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
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-paper-muted px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-terracotta hover:text-white"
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

      {customLessonsList.length > 0 && (
        <section aria-label="Custom Study Studio Lessons" className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-ochre">
            Custom Study Studio Lessons (Unverified Rubric — Separate From Built-In Mastery)
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {customLessonsList.map((lesson) => (
              <article
                key={lesson.id}
                className="flex flex-col justify-between rounded-xl border border-ochre-border bg-paper-card p-5 shadow-sm"
              >
                <div>
                  <p className="inline-flex items-center gap-1 rounded-full border border-ochre-border bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    {ui.customUnverifiedBadge}
                  </p>
                  <h4 className="mt-3 text-base font-bold leading-snug text-ink">
                    {resolveTitle(lesson)}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {resolveSummary(lesson)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectLesson(lesson.id)}
                  className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-ochre bg-ochre-soft px-4 py-2 text-xs font-semibold text-ochre hover:bg-paper"
                >
                  <span>{copy.continueLesson}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Subtle reviewer/judge strip moved out of the primary learner hero (fixes L4) */}
      {(onStartJudgeTour || onOpenEvidence) && (
        <aside
          aria-label="Hackathon reviewer tools"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-paper-border pt-5 text-xs text-ink-subtle"
        >
          <span>
            Current public site: <strong className="font-medium text-ink-muted">offline demo (₹0, zero sign-in)</strong> — offline text checks cover EN, HI, TE &amp; code-mix; 8 Indic packs include quizzes &amp; self-check.{" "}
            Historical live verification (Dec 2026) covered <strong className="font-medium text-ink-muted">11/11 Sarvam AI products</strong> separately.
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {onStartJudgeTour && (
              <button
                type="button"
                data-testid="start-judge-tour-btn"
                onClick={onStartJudgeTour}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-forest-border bg-paper-card px-3 py-1.5 font-semibold text-forest transition-colors hover:bg-forest-soft"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Start 90s Judge Tour</span>
              </button>
            )}
            {onOpenEvidence && (
              <button
                type="button"
                onClick={onOpenEvidence}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-paper-border bg-paper-card px-3 py-1.5 font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
              >
                <span>Sarvam Integration Matrix →</span>
              </button>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
