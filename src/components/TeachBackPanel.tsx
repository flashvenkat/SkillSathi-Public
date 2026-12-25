"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square, Volume2, X } from "lucide-react";
import { convertBlobToPcm16Wav } from "@/lib/audio/pcm-wav";
import { DemoAccessBanner } from "@/components/DemoAccessBanner";
import type { Language, Lesson, TeachBackEvaluation } from "@/lib/types";
import { UI_STRINGS } from "@/lib/ui-strings";

interface TeachBackPanelProps {
  lesson: Lesson;
  language: Language;
  evaluation: TeachBackEvaluation | null;
  onEvaluated: (result: TeachBackEvaluation) => void;
  onContinue: () => void;
}

const MAX_RECORDING_SECONDS = 30;
const WAVEFORM_BAR_COUNT = 18;

const VOICE_COPY: Record<
  Language,
  {
    consentText: string;
    recordBtn: string;
    processingBtn: string;
    stopBtn: string;
    cancelBtn: string;
    cancelledMsg: string;
    micDeniedMsg: string;
    liveBadge: string;
  }
> = {
  en: {
    consentText:
      "I consent to send recorded audio to Sarvam AI for transcription when live voice is enabled (up to 30s; never stored by SkillSathi).",
    recordBtn: "Explain Using Voice (Max 30s)",
    processingBtn: "Processing...",
    stopBtn: "Stop & Transcribe",
    cancelBtn: "Cancel",
    cancelledMsg: "Recording cancelled.",
    micDeniedMsg:
      "Microphone permission denied or unavailable. Please type your explanation below.",
    liveBadge: "Live Sarvam AI",
  },
  hi: {
    consentText:
      "लाइव वॉइस सक्रिय होने पर मैं रिकॉर्ड किए गए ऑडियो को Sarvam AI पर भेजने की सहमति देता/देती हूँ (अधिकतम 30 सेकंड; SkillSathi इसे सेव नहीं करता)।",
    recordBtn: "आवाज़ से समझाएँ (अधिकतम 30s)",
    processingBtn: "प्रोसेस हो रहा है...",
    stopBtn: "रोकें और लिखें",
    cancelBtn: "रद्द करें",
    cancelledMsg: "रिकॉर्डिंग रद्द कर दी गई।",
    micDeniedMsg:
      "माइक्रोफ़ोन अनुमति नहीं मिली या उपलब्ध नहीं है। कृपया नीचे टाइप करें।",
    liveBadge: "लाइव Sarvam AI",
  },
  te: {
    consentText:
      "లైవ్ వాయిస్ ఆన్‌లో ఉన్నప్పుడు రికార్డ్ చేసిన ఆడియోను Sarvam AI కు పంపడానికి నేను అంగీకరిస్తున్నాను (గరిష్టంగా 30 సెకన్లు; SkillSathi సేవ్ చేయదు).",
    recordBtn: "వాయిస్‌తో వివరించండి (గరిష్టం 30s)",
    processingBtn: "ప్రాసెస్ చేస్తోంది...",
    stopBtn: "ఆపి ట్రాన్స్‌క్రైబ్ చేయండి",
    cancelBtn: "రద్దు చేయండి",
    cancelledMsg: "రికార్డింగ్ రద్దు చేయబడింది.",
    micDeniedMsg:
      "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది లేదా అందుబాటులో లేదు. దయచేసి క్రింద టైప్ చేయండి.",
    liveBadge: "లైవ్ Sarvam AI",
  },
};

export function TeachBackPanel({
  lesson,
  language,
  evaluation,
  onEvaluated,
  onContinue,
}: TeachBackPanelProps) {
  const ui = UI_STRINGS[language].teachBack;
  const v = VOICE_COPY[language];
  const [explanation, setExplanation] = useState("");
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

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const cancelledRef = useRef(false);
  const recordingStartedAtRef = useRef<number | null>(null);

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
      formData.append("language", language);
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
        setVoiceStatus("Transcript added above — please review and edit before submitting.");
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

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          language,
          explanation: explanation.trim(),
        }),
      });

      const data = (await response.json()) as TeachBackEvaluation & {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Evaluation request failed.");
        return;
      }

      onEvaluated(data);
    } catch {
      setError("Network error while evaluating explanation.");
    } finally {
      setIsSubmitting(false);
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
          language,
          text: lesson.summary[language].slice(0, 300),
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

  return (
    <div className="space-y-6">
      <DemoAccessBanner language={language} />
      <section className="rounded-xl border border-paper-border bg-paper-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-ink">{ui.heading}</h2>
          <span className="rounded-full border border-ochre-border bg-ochre-soft px-3 py-1 text-xs font-semibold text-ochre">
            {ui.demoBadge}
          </span>
        </div>

        <p className="mt-2 text-base leading-relaxed text-ink">
          {lesson.teachBackPrompt[language]}
        </p>
        <p className="mt-3 rounded-lg border border-paper-border bg-paper-muted px-3.5 py-2.5 text-xs text-ink-muted">
          {ui.privacyNotice}
        </p>

        {/* Voice Tutor Recording & Waveform Controls */}
        <div className="mt-4 rounded-xl border border-paper-border bg-paper p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-ink">
              {ui.voiceNoticeTitle}
            </h3>
            <span className="font-mono text-xs text-ink-subtle">
              {recordingSeconds}s / {MAX_RECORDING_SECONDS}s
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {ui.voiceNoticeBody}
          </p>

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
                className="inline-flex items-center gap-1.5 rounded-lg border border-terracotta bg-paper-card px-3.5 py-2 text-xs font-semibold text-terracotta transition-colors hover:bg-terracotta-soft disabled:cursor-not-allowed disabled:opacity-50"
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
                  className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
                >
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{v.stopBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={cancelRecording}
                  className="inline-flex items-center gap-1 rounded-lg border border-paper-border bg-paper-card px-3 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-paper-border bg-paper-card px-3.5 py-2 text-xs font-semibold text-ink hover:bg-paper-muted disabled:opacity-50"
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

        {/* Editable Transcript / Typed Input */}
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
            className="w-full rounded-lg border border-paper-border bg-paper px-4 py-3 text-base text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-subtle">
              {ui.charCount(explanation.trim().length)}
            </span>
            <button
              type="submit"
              disabled={isSubmitting || explanation.trim().length === 0}
              className="rounded-lg bg-terracotta px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-terracotta-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? ui.evaluating : ui.submitButton}
            </button>
          </div>
        </form>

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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-ochre-border bg-ochre-soft px-3 py-1 text-xs font-semibold text-ochre">
              {evaluation.isLive ? v.liveBadge : ui.demoBadge}
            </span>
            <span className="text-sm font-bold text-ink">
              {ui.scoreLabel}: {evaluation.score}/100
            </span>
          </div>

          <p className="mt-3 text-base font-medium text-ink">
            {evaluation.summary[language]}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {evaluation.disclaimer[language]}
          </p>

          <h3 className="mt-5 text-sm font-semibold uppercase tracking-wide text-ink-muted">
            {ui.rubricHeading}
          </h3>
          <ul className="mt-3 space-y-2.5">
            {lesson.rubric.map((item) => {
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
                        {item.title[language]}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {result?.note[language] ?? item.description[language]}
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
