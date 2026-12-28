"use client";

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
import { getPlatformUiStrings, toCoreLanguage } from "@/lib/locales/platform-ui";
import { computeVerifiedMasterySummary, isCustomLessonId } from "@/lib/mastery-utils";
import type { Lesson, LocalProgressStore } from "@/lib/types";

const HERO_EXTRA_COPY = {
  en: {
    step1Title: "Pick your language",
    step1Desc: "EN, HI, TE + 8 Indic packs via Sarvam Translate",
    step2Title: "Fix a broken lab",
    step2Desc: "Start with a real mistake; zero shell execution",
    step3Title: "Prove transfer & mastery",
    step3Desc: "Fresh challenge, viva & honest local record",
    spotEyebrow: "Start Here · New in SkillSathi 8.0 (~2 min, Offline, ₹0)",
    spotSub: "No sign-in or setup needed. Hints stay clearly separated from independent mastery.",
    spotBtn: "Share a team file safely",
    fullTrack: "Start full lesson track",
    uploadNotes: "Upload Study Notes",
    assistedLabel: "assisted (hints used)",
  },
  hi: {
    step1Title: "अपनी भाषा चुनें",
    step1Desc: "EN, HI, TE + Sarvam Translate द्वारा 8 भारतीय भाषाएँ",
    step2Title: "गलत लैब सुधारें",
    step2Desc: "असली गलती से शुरू करें; कोई शेल कमांड नहीं चलता",
    step3Title: "ट्रांसफ़र व महारत साबित करें",
    step3Desc: "नई चुनौती, वाइवा और ईमानदार स्थानीय रिकॉर्ड",
    spotEyebrow: "यहाँ से शुरू करें · SkillSathi 8.0 (~2 मिनट, ऑफ़लाइन, ₹0)",
    spotSub: "कोई साइन-इन नहीं। संकेत (hints) स्वतंत्र महारत से अलग दिखते हैं।",
    spotBtn: "टीम फ़ाइल सुरक्षित साझा करें",
    fullTrack: "पूरा पाठ्यक्रम खोलें",
    uploadNotes: "स्टडी नोट्स अपलोड करें",
    assistedLabel: "सहायता सहित (संकेत प्रयुक्त)",
  },
  te: {
    step1Title: "మీ భాషను ఎంచుకోండి",
    step1Desc: "EN, HI, TE + Sarvam Translate ద్వారా 8 భారతీయ భాషలు",
    step2Title: "తప్పు ల్యాబ్‌ను సరిదిద్దండి",
    step2Desc: "నిజమైన తప్పుతో ప్రారంభించండి; షెల్ అమలు ఉండదు",
    step3Title: "ట్రాన్స్‌ఫర్ & నైపుణ్యాన్ని నిరూపించండి",
    step3Desc: "కొత్త ఛాలెంజ్, వైవా & నిజాయితీ గల స్థానిక రికార్డు",
    spotEyebrow: "ఇక్కడ ప్రారంభించండి · SkillSathi 8.0 (~2 నిమి, ఆఫ్‌లైన్, ₹0)",
    spotSub: "సైన్-ఇన్ అవసరం లేదు. హింట్‌లు స్వతంత్ర నైపుణ్యం నుండి వేరుగా ఉంటాయి.",
    spotBtn: "టీమ్ ఫైల్‌ను సురక్షితంగా పంచుకోండి",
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

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-paper-border bg-paper-card p-6 shadow-sm sm:p-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {copy.heroTitle}
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-ink-muted">
            {copy.heroSubtitle}
          </p>
        </div>

        {/* Guided 3-step learner onboarding strip */}
        <div
          aria-label="How SkillSathi works"
          className="mt-5 grid gap-2.5 rounded-xl border border-paper-border bg-paper p-3.5 sm:grid-cols-3"
        >
          <div className="flex items-start gap-2.5 text-xs">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-terracotta font-bold text-white">
              1
            </span>
            <div>
              <p className="font-semibold text-ink">{hx.step1Title}</p>
              <p className="text-ink-muted">{hx.step1Desc}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 text-xs">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-terracotta font-bold text-white">
              2
            </span>
            <div>
              <p className="font-semibold text-ink">{hx.step2Title}</p>
              <p className="text-ink-muted">{hx.step2Desc}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 text-xs">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-terracotta font-bold text-white">
              3
            </span>
            <div>
              <p className="font-semibold text-ink">{hx.step3Title}</p>
              <p className="text-ink-muted">{hx.step3Desc}</p>
            </div>
          </div>
        </div>

        {/* Immediate first-time learner callout for signature Fix My Mistake loop */}
        {onOpenFixMistake && (
          <div
            data-testid="fix-mistake-spotlight"
            className="mt-4 flex flex-col gap-3 rounded-xl border border-terracotta-border bg-terracotta-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-terracotta">
                {hx.spotEyebrow}
              </p>
              <p className="mt-0.5 text-sm font-bold text-ink">
                Fix a real <span className="font-mono">chmod 460 → 640</span> owner/group swap, then prove transfer on <span className="font-mono">650</span>.
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {hx.spotSub}
              </p>
            </div>
            <button
              type="button"
              data-testid="open-fix-mistake-cta"
              onClick={onOpenFixMistake}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-terracotta px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-terracotta-hover"
            >
              <span>{hx.spotBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Primary learner CTAs */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {recommended && (
            <button
              type="button"
              data-testid="recommended-next-cta"
              onClick={() => onSelectLesson(recommended.lesson.id)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-terracotta bg-paper-card px-5 py-2.5 text-sm font-semibold text-terracotta shadow-sm transition-colors hover:bg-terracotta-soft"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>
                {recommended.reason === "review_now"
                  ? `Review now: ${resolveTitle(recommended.lesson)}`
                  : recommended.reason === "lowest_score"
                    ? `Strengthen: ${resolveTitle(recommended.lesson)}`
                    : hx.fullTrack}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {onOpenStudio && (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-paper-border bg-paper-card px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
            >
              <Sparkles className="h-4 w-4 text-terracotta" aria-hidden="true" />
              <span>{hx.uploadNotes}</span>
            </button>
          )}
        </div>
        <p className="mt-3 text-xs text-ink-subtle">
          Public demo mode runs offline at ₹0. Offline Teach-Back keyword checks currently cover English, Hindi, Telugu &amp; code-mix; the 8 additional Indic languages offer full lesson reading, quizzes, and ungraded self-check rubrics.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">{copy.statsLessons}</p>
            <p className="mt-1 text-xl font-bold text-ink">{summary.builtinTotal}</p>
          </div>
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">{copy.statsStarted}</p>
            <p
              data-testid="verified-started-count"
              className="mt-1 text-xl font-bold text-terracotta"
            >
              {summary.builtinStarted}
            </p>
          </div>
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">{copy.statsMastered}</p>
            <p
              data-testid="verified-mastered-count"
              className="mt-1 text-xl font-bold text-forest"
            >
              {summary.builtinMastered}/{summary.builtinTotal}
            </p>
            {summary.builtinAssisted > 0 && (
              <p
                data-testid="verified-assisted-note"
                className="mt-0.5 text-[11px] font-semibold text-ochre"
              >
                + {summary.builtinAssisted} {hx.assistedLabel}
              </p>
            )}
          </div>
        </div>
        {summary.customCount > 0 && (
          <p className="mt-3 text-xs text-ink-subtle">
            {ui.customExcludedNote} ({summary.customCount})
          </p>
        )}
      </section>

      <section aria-label={copy.statsLessons} className="grid gap-4 sm:grid-cols-3">
        {builtinLessons.map((lesson) => {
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
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-paper-border bg-paper-muted/60 px-4 py-3 text-xs text-ink-muted"
        >
          <span>
            <strong className="text-ink">For Judges &amp; Reviewers:</strong> Public demo runs offline at ₹0 (11/11 live-verified Sarvam AI products: 10 REST/SDK adapters + programmatic Managed Agents REST API &amp; <code className="font-mono">/api/mcp</code>).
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
