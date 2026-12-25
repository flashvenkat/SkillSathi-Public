"use client";

import { useState } from "react";
import { Loader2, Mic, Volume2 } from "lucide-react";
import { LinuxPermissionPlayground } from "@/components/playgrounds/LinuxPermissionPlayground";
import { PhishingUrlLab } from "@/components/playgrounds/PhishingUrlLab";
import { PythonValidationSimulator } from "@/components/playgrounds/PythonValidationSimulator";
import type { Language, Lesson } from "@/lib/types";
import { UI_STRINGS } from "@/lib/ui-strings";

interface LessonViewerProps {
  lesson: Lesson;
  language: Language;
  onContinue: () => void;
}

const VOICE_CTA: Record<
  Language,
  { listenBtn: string; explainVoiceBtn: string; demoTtsNote: string }
> = {
  en: {
    listenBtn: "Listen to Lesson",
    explainVoiceBtn: "Explain Using Voice",
    demoTtsNote:
      "TTS boundary checked in demo mode (Sarvam's latest TTS model, 500-char limit). Live audio is pending API activation.",
  },
  hi: {
    listenBtn: "पाठ सुनें",
    explainVoiceBtn: "आवाज़ से समझाएँ",
    demoTtsNote:
      "TTS डेमो मोड में जाँचा गया (500-अक्षर सीमा)। लाइव ऑडियो API सक्रिय होने पर चलेगा।",
  },
  te: {
    listenBtn: "పాఠం వినండి",
    explainVoiceBtn: "వాయిస్‌తో వివరించండి",
    demoTtsNote:
      "TTS డెమో మోడ్‌లో తనిఖీ చేయబడింది (500-అక్షరాల పరిమితి). లైవ్ ఆడియో API యాక్టివేషన్ తర్వాత వస్తుంది.",
  },
};

export function LessonViewer({
  lesson,
  language,
  onContinue,
}: LessonViewerProps) {
  const ui = UI_STRINGS[language].lesson;
  const voiceUi = VOICE_CTA[language];
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [ttsStatus, setTtsStatus] = useState<string | null>(null);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);

  async function handleListen() {
    setIsTtsLoading(true);
    setTtsStatus(null);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          text: lesson.summary[language].slice(0, 500),
        }),
      });
      const data = (await res.json()) as {
        isLive?: boolean;
        audioBase64?: string | null;
        mimeType?: string | null;
        message?: string;
      };
      if (data.isLive && data.audioBase64) {
        const bin = atob(data.audioBase64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        setTtsAudioUrl(
          URL.createObjectURL(
            new Blob([bytes], { type: data.mimeType ?? "audio/wav" })
          )
        );
      }
      setTtsStatus(data.message ?? voiceUi.demoTtsNote);
    } catch {
      setTtsStatus(voiceUi.demoTtsNote);
    } finally {
      setIsTtsLoading(false);
    }
  }

  return (
    <article className="space-y-6">
      <header className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-muted">
          <span className="rounded-full bg-paper-muted px-3 py-1 text-ink">
            {lesson.topic}
          </span>
          <span>{ui.estimatedMinutes(lesson.estimatedMinutes)}</span>
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {lesson.title[language]}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-ink-muted">
          {lesson.summary[language]}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleListen}
            disabled={isTtsLoading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-terracotta bg-terracotta-soft px-4 py-2 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white disabled:opacity-50"
          >
            {isTtsLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{voiceUi.listenBtn}</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-paper-border bg-paper px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta"
          >
            <Mic className="h-4 w-4 text-terracotta" aria-hidden="true" />
            <span>{voiceUi.explainVoiceBtn}</span>
          </button>
        </div>

        {ttsStatus && (
          <p role="status" className="mt-2.5 text-xs font-medium text-ochre">
            {ttsStatus}
          </p>
        )}
        {ttsAudioUrl && (
          <audio controls src={ttsAudioUrl} className="mt-2.5 w-full" />
        )}

        <p className="mt-4 rounded-lg border border-ochre-border bg-ochre-soft px-3.5 py-2.5 text-xs font-medium text-ochre">
          {ui.displayOnlyNote}
        </p>
      </header>

      <div className="space-y-4">
        {lesson.sections.map((section) => (
          <section
            key={section.id}
            className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6"
          >
            <h3 className="text-lg font-semibold text-ink">
              {section.title[language]}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">
              {section.body[language]}
            </p>
            {section.codeExample && (
              <div className="mt-4 overflow-hidden rounded-lg border border-paper-border bg-[#231F1C] text-[#FAF6EE]">
                <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed">
                  <code>{section.codeExample}</code>
                </pre>
                {section.codeCaption && (
                  <p className="border-t border-[#3A342F] bg-[#2B2622] px-4 py-2 text-xs text-[#DFD5C8]">
                    {section.codeCaption[language]}
                  </p>
                )}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Interactive Playground per Lesson */}
      <div id="interactive-playground">
        {lesson.id === "linux-permissions-01" && (
          <LinuxPermissionPlayground language={language} />
        )}
        {lesson.id === "python-validation-01" && (
          <PythonValidationSimulator language={language} />
        )}
        {lesson.id === "phishing-urls-01" && (
          <PhishingUrlLab language={language} />
        )}
      </div>

      <section className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6">
        <h3 className="text-lg font-semibold text-ink">
          {ui.practicalExamples}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-1">
          {lesson.practicalExamples.map((ex) => (
            <div
              key={ex.id}
              className="rounded-lg border border-paper-border bg-paper p-4"
            >
              <p className="text-sm font-semibold text-ink">
                {ex.title[language]}
              </p>
              <pre className="mt-2 overflow-x-auto rounded bg-[#231F1C] px-3 py-2 font-mono text-sm text-[#FAF6EE]">
                <code>{ex.command}</code>
              </pre>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {ex.explanation[language]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6">
        <h3 className="text-lg font-semibold text-ink">{ui.commonMistakes}</h3>
        <div className="mt-4 space-y-3">
          {lesson.commonMistakes.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-terracotta-border bg-terracotta-soft/50 p-4"
            >
              <p className="text-sm font-semibold text-ink">
                {item.mistake[language]}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                <span className="font-semibold text-forest">{ui.fixLabel} </span>
                {item.fix[language]}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onContinue}
          className="rounded-lg bg-terracotta px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-terracotta-hover"
        >
          {ui.nextToTeachBack}
        </button>
      </div>
    </article>
  );
}
