"use client";

import { ArrowRight, BookOpen, CheckCircle2, Clock } from "lucide-react";
import type {
  Language,
  Lesson,
  LocalProgressStore,
  ReviewBand,
} from "@/lib/types";

interface LandingDashboardProps {
  lessons: Lesson[];
  language: Language;
  store: LocalProgressStore;
  onSelectLesson: (lessonId: string) => void;
}

const DASHBOARD_COPY: Record<
  Language,
  {
    heroTitle: string;
    heroSubtitle: string;
    statsLessons: string;
    statsStarted: string;
    statsMastered: string;
    startLesson: string;
    continueLesson: string;
    notStarted: string;
    scorePrefix: string;
    bands: Record<ReviewBand, string>;
  }
> = {
  en: {
    heroTitle: "Learn core technical skills in your own language.",
    heroSubtitle:
      "Read a focused micro-lesson, practice in an interactive lab, explain it back in English, Hindi, or Telugu, and lock in retention with a 5-question quiz.",
    statsLessons: "Available Skills",
    statsStarted: "In Progress",
    statsMastered: "Mastered",
    startLesson: "Start Skill",
    continueLesson: "Continue Learning",
    notStarted: "Not started yet",
    scorePrefix: "Last score:",
    bands: {
      relearn: "Needs Review",
      consolidate: "Consolidating",
      mastered: "Mastered",
    },
  },
  hi: {
    heroTitle: "अपनी भाषा में मुख्य तकनीकी कौशल सीखें।",
    heroSubtitle:
      "माइक्रो-पाठ पढ़ें, इंटरैक्टिव लैब में अभ्यास करें, हिन्दी, अंग्रेज़ी या तेलुगु में अपने शब्दों में समझाएँ, और 5-प्रश्न क्विज़ से दक्षता पक्की करें।",
    statsLessons: "उपलब्ध कौशल",
    statsStarted: "जारी पाठ",
    statsMastered: "दक्ष",
    startLesson: "शुरू करें",
    continueLesson: "सीखना जारी रखें",
    notStarted: "अभी शुरू नहीं हुआ",
    scorePrefix: "अंतिम स्कोर:",
    bands: {
      relearn: "रिव्यू आवश्यक",
      consolidate: "मज़बूत हो रहा है",
      mastered: "दक्ष",
    },
  },
  te: {
    heroTitle: "మీ స్వంత భాషలో కీలక టెక్నికల్ నైపుణ్యాలను నేర్చుకోండి.",
    heroSubtitle:
      "మైక్రో-పాఠం చదవండి, ఇంటరాక్టివ్ ల్యాబ్‌లో సాధన చేయండి, తెలుగు, ఇంగ్లీష్ లేదా హిందీలో వివరించండి మరియు 5-ప్రశ్నల క్విజ్‌తో నైపుణ్యాన్ని నిర్ధారించుకోండి.",
    statsLessons: "అందుబాటులో ఉన్న నైపుణ్యాలు",
    statsStarted: "కొనసాగుతున్నవి",
    statsMastered: "నైపుణ్యం పొందినవి",
    startLesson: "ప్రారంభించండి",
    continueLesson: "నేర్చుకోవడం కొనసాగించండి",
    notStarted: "ఇంకా ప్రారంభించలేదు",
    scorePrefix: "చివరి స్కోర్:",
    bands: {
      relearn: "రివ్యూ అవసరం",
      consolidate: "బలపడుతోంది",
      mastered: "నైపుణ్యం",
    },
  },
};

export function LandingDashboard({
  lessons,
  language,
  store,
  onSelectLesson,
}: LandingDashboardProps) {
  const copy = DASHBOARD_COPY[language];
  const startedCount = Object.keys(store.lessons).length;
  const masteredCount = Object.values(store.lessons).filter(
    (r) => r.review.band === "mastered"
  ).length;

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
            <p className="mt-1 text-xl font-bold text-ink">{lessons.length}</p>
          </div>
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">
              {copy.statsStarted}
            </p>
            <p className="mt-1 text-xl font-bold text-terracotta">
              {startedCount}
            </p>
          </div>
          <div className="rounded-xl border border-paper-border bg-paper p-3.5">
            <p className="text-xs font-medium text-ink-subtle">
              {copy.statsMastered}
            </p>
            <p className="mt-1 text-xl font-bold text-forest">
              {masteredCount}
            </p>
          </div>
        </div>
      </section>

      <section aria-label={copy.statsLessons} className="grid gap-4 sm:grid-cols-3">
        {lessons.map((lesson) => {
          const record = store.lessons[lesson.id];
          const band = record?.review.band;

          return (
            <article
              key={lesson.id}
              className="flex flex-col justify-between rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm transition-colors hover:border-terracotta-border"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-ink-muted">
                  <span className="rounded-full bg-paper-muted px-2.5 py-0.5 text-ink">
                    {lesson.topic}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {lesson.estimatedMinutes}m
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-ink">
                  {lesson.title[language]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {lesson.summary[language]}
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
