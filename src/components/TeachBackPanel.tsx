"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Languages, Sparkles, Square, Volume2, X } from "lucide-react";
import { convertBlobToPcm16Wav } from "@/lib/audio/pcm-wav";
import { LANGUAGE_REGISTRY, type PlatformLanguage } from "@/lib/languages";
import { DemoAccessBanner } from "@/components/DemoAccessBanner";
import { getPlatformUiStrings, toCoreLanguage } from "@/lib/locales/platform-ui";
import { formatMisconceptionLabel } from "@/lib/misconception-labels";
import type { LocalizedLessonView } from "@/lib/locales/types";
import type { PrismDiagnostic } from "@/lib/sarvam/prism";
import type { TeachBackEvaluation } from "@/lib/types";

interface TeachBackPanelProps {
  lessonView: LocalizedLessonView;
  language: PlatformLanguage;
  evaluation: TeachBackEvaluation | null;
  onEvaluated: (result: TeachBackEvaluation) => void;
  onContinue: () => void;
  onHintUsed?: () => void;
  onRemediateInLab?: (focusNote: string) => void;
  onMisconceptionEvent?: (event: {
    activeCode: string | null;
    activeCodes?: string[];
    activeLabel?: string;
    hasContradiction?: boolean;
    evaluationStatus?: "evaluated" | "insufficient_evidence" | "unsupported_language";
    explanationLength: number;
    evaluationScore: number;
    metRubricIds: string[];
  }) => void;
}

const MAX_RECORDING_SECONDS = 30;
const WAVEFORM_BAR_COUNT = 18;

export function TeachBackPanel({
  lessonView,
  language,
  evaluation,
  onEvaluated,
  onContinue,
  onHintUsed,
  onRemediateInLab,
  onMisconceptionEvent,
}: TeachBackPanelProps) {
  const lesson = lessonView.rawLesson;
  const coreLang = toCoreLanguage(language);
  const fullUi = getPlatformUiStrings(language);
  const ui = fullUi.teachBack;
  const v = fullUi.voice;
  const [explanation, setExplanation] = useState("");
  const [stuckOpen, setStuckOpen] = useState(false);
  const [supportUsed, setSupportUsed] = useState(false);
  const [lastEvaluatedText, setLastEvaluatedText] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Voice recording state
  const [voiceConsent, setVoiceConsent] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [bars, setBars] = useState<number[]>(() =>
    Array.from({ length: WAVEFORM_BAR_COUNT }, () => 12)
  );

  // TTS state
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);

  // SkillSathi 2.0: Prism diagnostic + language tools (LID / Translate / Transliterate)
  const [prismDiagnostic, setPrismDiagnostic] = useState<PrismDiagnostic | null>(null);
  const [isRunningPrism, setIsRunningPrism] = useState(false);
  const [detectedScript, setDetectedScript] = useState<string | null>(null);
  const [translateTarget, setTranslateTarget] = useState<PlatformLanguage>("ta");
  const [toolNotice, setToolNotice] = useState<string | null>(null);
  const [translatedPreview, setTranslatedPreview] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const cancelledRef = useRef(false);
  const recordingStartedAtRef = useRef<number | null>(null);
  const evalRequestIdRef = useRef(0);
  const evalAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      if (ttsAudioUrl) URL.revokeObjectURL(ttsAudioUrl);
    };
  }, [ttsAudioUrl]);

  function cleanupRecordingResources() {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setBars(Array.from({ length: WAVEFORM_BAR_COUNT }, () => 12));
  }

  async function startRecording() {
    if (!voiceConsent) return;
    setVoiceStatus(null);
    setError(null);
    cancelledRef.current = false;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setVoiceStatus(
        "Microphone recording is unavailable in this browser. Please type your explanation below."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const wasCancelled = cancelledRef.current;
        const startedAt = recordingStartedAtRef.current;
        recordingStartedAtRef.current = null;
        const elapsedSeconds =
          startedAt !== null
            ? Math.min(
                MAX_RECORDING_SECONDS,
                Math.max(1, Math.round((Date.now() - startedAt) / 1000))
              )
            : 1;
        cleanupRecordingResources();
        setIsRecording(false);

        if (wasCancelled || chunksRef.current.length === 0) {
          return;
        }

        const baseMime = (recorder.mimeType || "audio/webm")
          .split(";")[0]
          ?.trim()
          .toLowerCase() || "audio/webm";
        const rawBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || baseMime,
        });

        let uploadBlob: Blob = new Blob(chunksRef.current, { type: baseMime });
        try {
          uploadBlob = await convertBlobToPcm16Wav(rawBlob);
        } catch {
          // Fallback to base container MIME type if browser cannot decode in-memory
        }

        await submitAudioToStt(uploadBlob, elapsedSeconds);
      };

      // Setup waveform visualizer via Web Audio AnalyserNode
      try {
        const audioCtx = new AudioContext();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateWave = () => {
          analyser.getByteFrequencyData(dataArray);
          const nextBars = Array.from({ length: WAVEFORM_BAR_COUNT }, (_, i) => {
            const val = dataArray[i % dataArray.length] ?? 0;
            return Math.max(12, Math.min(100, Math.round((val / 255) * 100)));
          });
          setBars(nextBars);
          animFrameRef.current = window.requestAnimationFrame(updateWave);
        };
        updateWave();
      } catch {
        // Waveform visualization is optional; recording still works
      }

      setRecordingSeconds(0);
      recordingStartedAtRef.current = Date.now();
      setIsRecording(true);
      recorder.start();

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev + 1 >= MAX_RECORDING_SECONDS) {
            recorder.stop();
            return MAX_RECORDING_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      cleanupRecordingResources();
      setIsRecording(false);
      setVoiceStatus(v.micDeniedMsg);
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }

  function cancelRecording() {
    cancelledRef.current = true;
    chunksRef.current = [];
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecordingResources();
      setIsRecording(false);
    }
    setRecordingSeconds(0);
    setVoiceStatus(v.cancelledMsg);
  }

  async function submitAudioToStt(blob: Blob, durationSeconds: number) {
    setIsTranscribing(true);
    setVoiceStatus(null);
    try {
      const normalizedType = blob.type.split(";")[0]?.trim().toLowerCase() || "audio/webm";
      const extMap: Record<string, string> = {
        "audio/wav": "wav",
        "audio/x-wav": "wav",
        "audio/webm": "webm",
        "audio/ogg": "ogg",
        "audio/mp4": "m4a",
        "audio/mpeg": "mp3",
        "audio/mp3": "mp3",
      };
      const ext = extMap[normalizedType] ?? "webm";
      const formData = new FormData();
      formData.append("language", coreLang);
      formData.append("durationSeconds", String(durationSeconds));
      formData.append("file", blob, `teachback.${ext}`);

      const response = await fetch("/api/stt", {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as {
        ok?: boolean;
        transcript?: string | null;
        message?: string;
        error?: string;
      };

      if (data.ok && data.transcript) {
        setExplanation((prev) =>
          prev.trim() ? `${prev.trim()} ${data.transcript}` : data.transcript!
        );
        setVoiceStatus("Transcript added below — please review and edit before submitting.");
      } else {
        setVoiceStatus(
          data.message ??
            data.error ??
            "Live Sarvam STT is not active. Please type your explanation below."
        );
      }
    } catch {
      setVoiceStatus(
        "Unable to reach STT endpoint. Please type your explanation below."
      );
    } finally {
      setIsTranscribing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!explanation.trim()) return;

    evalAbortRef.current?.abort();
    const controller = new AbortController();
    evalAbortRef.current = controller;
    const reqId = ++evalRequestIdRef.current;

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          lessonId: lesson.id,
          language: coreLang,
          selectedLanguage: language,
          explanation: explanation.trim(),
          ...(lesson.id.startsWith("custom-") ? { customLesson: lesson } : {}),
        }),
      });

      const data = (await response.json()) as TeachBackEvaluation & {
        ok?: boolean;
        error?: string;
      };

      // Guard against stale responses overwriting a newer submission!
      if (reqId !== evalRequestIdRef.current) return;

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Evaluation request failed.");
        return;
      }

      onEvaluated(data);
      setLastEvaluatedText(explanation.trim());
      if (onMisconceptionEvent) {
        const metRubricIds = data.rubricResults
          .filter((r) => r.met)
          .map((r) => r.criterionId);
        const activeCodes = data.detectedMisconceptions ?? [];
        const hasContradiction =
          (data.detectedContradictions?.length ?? 0) > 0 || activeCodes.length > 0;
        onMisconceptionEvent({
          activeCode: activeCodes[0] ?? null,
          activeCodes,
          activeLabel: activeCodes[0]?.replace(/_/g, " "),
          hasContradiction,
          evaluationStatus: data.evaluationStatus ?? "evaluated",
          explanationLength: explanation.trim().length,
          evaluationScore: data.score,
          metRubricIds,
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (reqId !== evalRequestIdRef.current) return;
      setError("Network error while evaluating explanation.");
    } finally {
      if (reqId === evalRequestIdRef.current) {
        setIsSubmitting(false);
      }
    }
  }

  async function handleTtsCheck() {
    setIsSynthesizing(true);
    setTtsNotice(null);
    if (ttsAudioUrl) {
      URL.revokeObjectURL(ttsAudioUrl);
      setTtsAudioUrl(null);
    }

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: coreLang,
          text: lessonView.summary.slice(0, 300),
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        isLive?: boolean;
        audioBase64?: string | null;
        mimeType?: string | null;
        message?: string;
      };

      if (data.isLive && data.audioBase64) {
        const binary = atob(data.audioBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType ?? "audio/wav" });
        setTtsAudioUrl(URL.createObjectURL(blob));
      }

      setTtsNotice(data.message ?? ui.ttsDemoNote);
    } catch {
      setTtsNotice(ui.ttsDemoNote);
    } finally {
      setIsSynthesizing(false);
    }
  }

  async function handlePrismCheck() {
    if (!explanation.trim()) return;
    setIsRunningPrism(true);
    setError(null);
    setToolNotice(null);
    try {
      const response = await fetch("/api/prism-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonId: lesson.id,
            language: coreLang,
            selectedLanguage: language,
            explanation: explanation.trim(),
            ...(lesson.id.startsWith("custom-") ? { customLesson: lesson } : {}),
          }),
      });
      const data = (await response.json()) as TeachBackEvaluation & {
        ok?: boolean;
        diagnostic?: PrismDiagnostic;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Prism diagnostic failed.");
        return;
      }
      if (data.diagnostic) {
        setPrismDiagnostic(data.diagnostic);
        if (onMisconceptionEvent) {
          const code = data.diagnostic.misconception.code;
          const activeCodes = Array.from(
            new Set([
              ...(data.detectedMisconceptions ?? []),
              ...(code !== "none" ? [code] : []),
            ])
          );
          const metRubricIds = data.rubricResults
            .filter((r) => r.met)
            .map((r) => r.criterionId);
          onMisconceptionEvent({
            activeCode: activeCodes[0] ?? null,
            activeCodes,
            activeLabel: activeCodes[0]?.replace(/_/g, " "),
            hasContradiction:
              activeCodes.length > 0 || (data.detectedContradictions?.length ?? 0) > 0,
            evaluationStatus: data.evaluationStatus ?? "evaluated",
            explanationLength: explanation.trim().length,
            evaluationScore: data.score,
            metRubricIds,
          });
        }
      }
      onEvaluated(data);
      setLastEvaluatedText(explanation.trim());
    } catch {
      setError("Network error while running Prism check.");
    } finally {
      setIsRunningPrism(false);
    }
  }

  async function handleDetectScript() {
    if (!explanation.trim()) return;
    setToolNotice(null);
    try {
      const res = await fetch("/api/lid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: explanation.trim().slice(0, 500) }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        languageCode?: string;
        scriptCode?: string;
        mode?: string;
        message?: string;
      };
      if (data.ok && data.languageCode) {
        setDetectedScript(`${data.scriptCode ?? "?"} · ${data.languageCode} (${data.mode ?? "demo"})`);
      } else {
        setToolNotice(data.message ?? "Could not detect script.");
      }
    } catch {
      setToolNotice("Unable to reach language detection endpoint.");
    }
  }

  async function handleTranslatePreview() {
    const sourceText = evaluation?.summary[coreLang] ?? explanation.trim();
    if (!sourceText) return;
    setToolNotice(null);
    setTranslatedPreview(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: (evaluation?.summary[coreLang] ?? explanation.trim()).slice(0, 1000),
          sourceLanguage: language,
          targetLanguage: translateTarget,
          maskCode: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        translatedText?: string | null;
        message?: string;
      };
      if (data.translatedText) {
        setTranslatedPreview(data.translatedText);
      }
      setToolNotice(data.message ?? "Translation check completed.");
    } catch {
      setToolNotice("Unable to reach translation endpoint.");
    }
  }

  async function handleTransliteratePreview() {
    if (!explanation.trim()) return;
    setToolNotice(null);
    try {
      const res = await fetch("/api/transliterate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: explanation.trim().slice(0, 500),
          sourceLanguage: language,
          targetLanguage: translateTarget,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        transliteratedText?: string | null;
        message?: string;
      };
      if (data.transliteratedText) {
        setTranslatedPreview(data.transliteratedText);
      }
      setToolNotice(data.message ?? "Transliteration check completed.");
    } catch {
      setToolNotice("Unable to reach transliteration endpoint.");
    }
  }

  return (
    <div className="space-y-6">
      <DemoAccessBanner language={language} />
      <section className="rounded-2xl bg-paper-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">{ui.heading}</h2>
            {lessonView.isAiTranslated && (
              <span className="rounded-full bg-ochre-soft px-2.5 py-0.5 text-[11px] font-semibold text-ochre">
                {fullUi.aiTranslatedBadge}
              </span>
            )}
          </div>
          <span className="rounded-full bg-ochre-soft px-3 py-1 text-xs font-medium text-ochre">
            {ui.demoBadge}
          </span>
        </div>

        <p className="mt-2 text-base leading-relaxed text-ink">
          {lessonView.teachBackPrompt}
        </p>
        <p className="sr-only">Explain it in your own words.</p>

        {/* Primary Editor FIRST — prompt -> write -> ONE dominant check action */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label htmlFor="teach-back-input" className="sr-only">
            {ui.heading}
          </label>
          <textarea
            id="teach-back-input"
            rows={5}
            maxLength={4000}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder={ui.placeholder}
            className="w-full rounded-xl border border-paper-border bg-paper px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
              <span>{ui.charCount(explanation.trim().length)}</span>
              {supportUsed && (
                <span
                  data-testid="teachback-assisted-badge"
                  className="rounded-full bg-ochre-soft px-2 py-0.5 text-[11px] font-semibold text-ochre"
                >
                  Assisted (hint/example used)
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrismCheck}
                disabled={isRunningPrism || isSubmitting || explanation.trim().length === 0}
                title="Checks for common misconceptions and highlights which concepts to strengthen before final grading."
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-paper-border bg-paper px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRunningPrism ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4 text-terracotta" aria-hidden="true" />
                )}
                <span>{isRunningPrism ? "Checking..." : "Prism Check"}</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting || explanation.trim().length === 0}
                className="min-h-[44px] rounded-xl bg-terracotta px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? ui.evaluating : ui.submitButton}
              </button>
            </div>
          </div>
        </form>

        {/* Consolidated Language & Sentence-Frame Assistance */}
        <div
          aria-label="Language tip"
          className="mt-4 flex flex-wrap items-center gap-2 border-t border-paper-border/70 pt-3.5 text-xs text-ink-muted"
        >
          <span>Write in English, Hindi, Telugu, or code-mix.</span>
          <button
            type="button"
            data-testid="stuck-language-help-btn"
            aria-expanded={stuckOpen}
            onClick={() => setStuckOpen((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white"
          >
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stuck? Explain in your language</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!supportUsed) {
                setSupportUsed(true);
                onHintUsed?.();
              }
              setExplanation(
                lesson.id === "linux-permissions-01"
                  ? "లినక్స్‌లో యజమాని (owner), సమూహం (group), ఇతరులు (others) వేర్వేరుగా ఉంటారు. read=4, write=2, execute=1 కాబట్టి chmod 640 ఇతరులకు అనుమతి ఇవ్వదు."
                  : lesson.id === "python-validation-01"
                    ? "వినియోగదారు ఇన్‌పుట్‌పై eval() వాడకూడదు. int() తో మార్చి ValueError ను catch చేసి పరిధిని తనిఖీ చేయాలి."
                    : "HTTPS కేవలం డేటాను ఎన్‌క్రిప్ట్ చేస్తుంది, అది నిజమైన సైట్ అని హామీ ఇవ్వదు. మొదటి '/' ముందు ఉన్న డొమైన్‌ను చూడాలి."
              );
            }}
            className="inline-flex min-h-[38px] items-center rounded-lg bg-paper-muted px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-terracotta-soft hover:text-terracotta"
          >
            Try Telugu example
          </button>
          <button
            type="button"
            onClick={() => {
              if (!supportUsed) {
                setSupportUsed(true);
                onHintUsed?.();
              }
              setExplanation(
                lesson.id === "linux-permissions-01"
                  ? "लिनक्स में मालिक, समूह और अन्य की अनुमतियाँ अलग होती हैं। read=4, write=2, execute=1 इसलिए chmod 640 सुरक्षित है।"
                  : lesson.id === "python-validation-01"
                    ? "अनट्रस्टेड इनपुट पर eval() कभी नहीं चलाना चाहिए। int() और ValueError से सुरक्षित जाँच करें।"
                    : "HTTPS केवल ट्रैफ़िक एन्क्रिप्ट करता है, असली डोमेन हमेशा पहले '/' से पहले जाँचें।"
              );
            }}
            className="inline-flex min-h-[38px] items-center rounded-lg bg-paper-muted px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-terracotta-soft hover:text-terracotta"
          >
            Try Hindi example
          </button>
        </div>

        {/* Context-aware mother-tongue scaffold drawer */}
        {stuckOpen && (
          <div
            data-testid="stuck-language-drawer"
            className="mt-3 rounded-xl bg-paper-muted/70 p-4 text-xs leading-relaxed text-ink"
          >
            <p className="font-semibold text-ink">
              You don&apos;t need perfect English to prove you understand.
            </p>
            <p className="mt-1 text-ink-muted">
              Write your answer in Hindi, Telugu, Hinglish, or Telugish — keep technical tokens like{" "}
              <code className="font-mono text-ink">chmod 640</code>,{" "}
              <code className="font-mono text-ink">int()</code>, or{" "}
              <code className="font-mono text-ink">HTTPS</code> in English.
              Using a starter frame marks this attempt as Assisted.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!supportUsed) {
                    setSupportUsed(true);
                    onHintUsed?.();
                  }
                  setExplanation((prev) =>
                    prev.trim()
                      ? prev
                      : "In simple words: read = __, write = __, execute = __. For chmod 640, owner can __, group can __, and others get __."
                  );
                }}
                className="min-h-[36px] rounded-lg bg-paper-card px-2.5 py-1.5 text-[11px] font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                Insert English frame
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!supportUsed) {
                    setSupportUsed(true);
                    onHintUsed?.();
                  }
                  setExplanation((prev) =>
                    prev.trim()
                      ? prev
                      : "सरल शब्दों में: chmod 640 में मालिक __ कर सकता है, समूह __ कर सकता है, और अन्य को __ अनुमति है।"
                  );
                }}
                className="min-h-[36px] rounded-lg bg-paper-card px-2.5 py-1.5 text-[11px] font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                हिन्दी वाक्य ढाँचा
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!supportUsed) {
                    setSupportUsed(true);
                    onHintUsed?.();
                  }
                  setExplanation((prev) =>
                    prev.trim()
                      ? prev
                      : "సరళంగా చెప్పాలంటే: chmod 640 లో యజమాని __ చేయగలరు, సమూహం __ చేయగలదు, మరియు ఇతరులకు __ అనుమతి ఉంటుంది."
                  );
                }}
                className="min-h-[36px] rounded-lg bg-paper-card px-2.5 py-1.5 text-[11px] font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                తెలుగు వాక్య నిర్మాణం
              </button>
            </div>
            <p className="mt-2 text-[11px] text-ink-subtle">
              Honest note: Offline demo grading checks English, Hindi, Telugu &amp; code-mix. Explanations in the other 8 Indic scripts are never marked wrong offline — they show a self-check rubric instead.
            </p>
          </div>
        )}

        {/* Collapsed Voice Controls (preserves consent, waveform, STT/TTS & honest offline notice without clutter) */}
        <details className="mt-4 rounded-xl bg-paper p-3.5" data-testid="voice-controls-disclosure">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-ink">
            <span className="inline-flex items-center gap-2">
              <Mic className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              <span>{ui.voiceNoticeTitle} (expand for voice &amp; audio summary)</span>
            </span>
            <span className="rounded-full bg-ochre-soft px-2 py-0.5 text-[10px] font-semibold text-ochre">
              Live mode off on public demo
            </span>
          </summary>
          <div className="mt-3 border-t border-paper-border/70 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-ink-muted">
                {ui.voiceNoticeBody}
              </p>
              <span className="font-mono text-xs text-ink-subtle">
                {recordingSeconds}s / {MAX_RECORDING_SECONDS}s
              </span>
            </div>

            <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={voiceConsent}
                onChange={(e) => setVoiceConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#C24E2D]"
              />
              <span>{v.consentText}</span>
            </label>

            {/* Waveform visualizer */}
            <div
              aria-hidden="true"
              className="mt-3 flex h-10 items-center justify-center gap-1 rounded-lg border border-paper-border bg-paper-card px-3"
            >
              {bars.map((height, idx) => (
                <span
                  key={idx}
                  style={{ height: `${height}%` }}
                  className={`w-1.5 rounded-full transition-all duration-75 ${
                    isRecording ? "bg-terracotta" : "bg-paper-border"
                  }`}
                />
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {!isRecording ? (
                <button
                  type="button"
                  disabled={!voiceConsent || isTranscribing}
                  onClick={startRecording}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-terracotta bg-paper-card px-3.5 py-2 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isTranscribing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isTranscribing ? v.processingBtn : v.recordBtn}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
                  >
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{v.stopBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={cancelRecording}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-paper-border bg-paper-card px-3 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{v.cancelBtn}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleTtsCheck}
                disabled={isSynthesizing}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-paper-border bg-paper-card px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper-muted disabled:opacity-50"
              >
                {isSynthesizing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{ui.ttsButton}</span>
              </button>
            </div>

            {voiceStatus && (
              <p role="status" className="mt-2.5 text-xs font-medium text-ochre">
                {voiceStatus}
              </p>
            )}
            {ttsNotice && (
              <p role="status" className="mt-2 text-xs font-medium text-ink-muted">
                {ttsNotice}
              </p>
            )}
            {ttsAudioUrl && (
              <audio controls src={ttsAudioUrl} className="mt-2 w-full" />
            )}
          </div>
        </details>

        <p className="mt-3 text-xs text-ink-subtle">
          {ui.privacyNotice}
        </p>

        {/* Compact SkillSathi Multilingual Tools (LID + Translate + Transliterate) — flat tonal surface */}
        <div
          data-testid="v2-language-tools"
          className="mt-4 rounded-xl bg-paper p-3.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
              <Languages className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              <span>10 Indic + EN Tools:</span>
            </span>
            <button
              type="button"
              onClick={handleDetectScript}
              disabled={!explanation.trim()}
              className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1 text-xs font-medium text-ink hover:bg-paper-muted disabled:opacity-50"
            >
              Detect Script
            </button>
            <label htmlFor="translate-target" className="sr-only">
              Target language
            </label>
            <select
              id="translate-target"
              value={translateTarget}
              onChange={(e) => setTranslateTarget(e.target.value as PlatformLanguage)}
              className="rounded-md border border-paper-border bg-paper-card px-2 py-1 text-xs text-ink"
            >
              {LANGUAGE_REGISTRY.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.nameEn}){lang.lessonStatus === "verified" ? " ✓" : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleTranslatePreview}
              disabled={!explanation.trim() && !evaluation}
              className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1 text-xs font-medium text-ink hover:bg-paper-muted disabled:opacity-50"
            >
              Translate
            </button>
            <button
              type="button"
              onClick={handleTransliteratePreview}
              disabled={!explanation.trim()}
              className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1 text-xs font-medium text-ink hover:bg-paper-muted disabled:opacity-50"
            >
              Transliterate
            </button>
            {detectedScript && (
              <span
                data-testid="detected-script-badge"
                className="rounded-full border border-forest-border bg-forest-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest"
              >
                {detectedScript}
              </span>
            )}
          </div>
          {toolNotice && (
            <p role="status" className="mt-2 text-xs text-ink-muted">
              {toolNotice}
            </p>
          )}
          {translatedPreview && (
            <p className="mt-2 rounded-lg border border-paper-border bg-paper-card px-3 py-2 text-sm text-ink">
              {translatedPreview}
            </p>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-terracotta-border bg-terracotta-soft px-3.5 py-2 text-sm text-terracotta"
          >
            {error}
          </p>
        )}
      </section>

      {evaluation && (
        <section
          aria-live="polite"
          className="rounded-xl border border-paper-border bg-paper-card p-6 shadow-sm"
        >
          {lastEvaluatedText !== null && explanation.trim() !== lastEvaluatedText && (
            <div
              role="status"
              data-testid="stale-eval-warning"
              className="mb-3 rounded-lg border border-ochre-border bg-ochre-soft px-3.5 py-2 text-xs font-semibold text-ochre"
            >
              Explanation edited — click Check to re-evaluate (showing previous result).
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-ochre-border bg-ochre-soft px-3 py-1 text-xs font-semibold text-ochre">
              {evaluation.isLive
                ? v.liveBadge
                : evaluation.evaluationStatus === "unsupported_language"
                  ? "Ungraded Offline (Self-Check)"
                  : evaluation.evaluationStatus === "insufficient_evidence"
                    ? "Insufficient Evidence (Demo)"
                    : "Keyword Coverage Check (Demo)"}
            </span>
            <span className="text-sm font-bold text-ink">
              {evaluation.evaluationStatus === "unsupported_language"
                ? "Not Graded Offline"
                : evaluation.isLive
                  ? `${ui.scoreLabel}: ${evaluation.score}/100`
                  : `Coverage: ${evaluation.score}/100`}
            </span>
          </div>

          {(evaluation.detectedMisconceptions?.length ?? 0) > 0 && (
            <div
              role="alert"
              data-testid="role-check-failed-banner"
              data-misconception-codes={evaluation.detectedMisconceptions?.join(",")}
              className="mt-3 rounded-lg border border-terracotta-border bg-terracotta-soft px-3.5 py-2.5 text-xs font-semibold text-terracotta"
            >
              Accuracy Check: Needs fix ({evaluation.detectedMisconceptions?.map(formatMisconceptionLabel).join("; ")}) — Mastery stays locked until corrected.
            </div>
          )}

          <p className="mt-3 text-base font-medium text-ink">
            {evaluation.summary[coreLang]}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {evaluation.disclaimer[coreLang]}
          </p>

          <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-ink-muted">
            {ui.rubricHeading}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {lessonView.rubric.map((item) => {
              const result = evaluation.rubricResults.find(
                (r) => r.criterionId === item.id
              );
              const met = result?.met ?? false;
              return (
                <li
                  key={item.id}
                  className={`rounded-lg border p-3.5 ${
                    met
                      ? "border-forest-border bg-forest-soft/60"
                      : "border-paper-border bg-paper"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {result?.note[coreLang] ?? item.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${
                        met
                          ? "bg-forest text-white"
                          : "bg-paper-muted text-ink-muted"
                      }`}
                    >
                      {met ? "✓" : "○"}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {prismDiagnostic && (
            <div
              data-testid="prism-diagnostic-card"
              className="mt-4 rounded-lg border border-terracotta-border bg-terracotta-soft/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-terracotta">
                  {prismDiagnostic.engine === "prism"
                    ? "Sarvam Prism Diagnostic"
                    : "Prism Diagnostic (Demo Heuristic)"}
                </span>
                <span className="text-xs font-semibold text-ink">
                  Clarity: {prismDiagnostic.clarityBand.value}/{prismDiagnostic.clarityBand.max}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink">
                {prismDiagnostic.misconception.tip}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {prismDiagnostic.rubricProbabilities.map((p) => {
                  const humanTitle =
                    lessonView.rubric.find((r) => r.id === p.criterionId)?.title ?? p.criterionId;
                  return (
                    <span
                      key={p.criterionId}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        p.met
                          ? "border border-forest-border bg-forest-soft text-forest"
                          : "border border-paper-border bg-paper-card text-ink-muted"
                      }`}
                    >
                      {humanTitle}: {Math.round(p.probability * 100)}%
                    </span>
                  );
                })}
              </div>
              {onRemediateInLab &&
                (prismDiagnostic.misconception.code !== "none" ||
                  prismDiagnostic.rubricProbabilities.some((p) => !p.met)) && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-terracotta-border/60 pt-3">
                    <span className="text-xs font-medium text-ink">
                      Turn this feedback into practice inside the safe interactive lab:
                    </span>
                    <button
                      type="button"
                      data-testid="remediate-in-lab-btn"
                      onClick={() => onRemediateInLab(prismDiagnostic.misconception.tip)}
                      className="rounded-lg bg-terracotta px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-terracotta-hover"
                    >
                      Practice in Interactive Lab →
                    </button>
                  </div>
                )}
            </div>
          )}
        </section>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onContinue}
          className="rounded-lg bg-terracotta px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-terracotta-hover"
        >
          {ui.nextToQuiz}
        </button>
      </div>
    </div>
  );
}
