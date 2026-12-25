import type { Language } from "@/lib/types";

export const SARVAM_ENDPOINTS = {
  stt: "https://api.sarvam.ai/speech-to-text",
  tts: "https://api.sarvam.ai/text-to-speech",
  chat: "https://api.sarvam.ai/v2/chat/completions",
} as const;

export const SARVAM_MODELS = {
  stt: "saaras:v4",
  tts: process.env.SARVAM_TTS_MODEL?.trim() || "sarvam-latest-tts",
  chat: "sarvam-105b-conversations",
} as const;

export const SARVAM_LIMITS = {
  sttMaxBytes: 5 * 1024 * 1024, // 5 MB
  sttMaxDurationSeconds: 30, // Sarvam REST STT limit
  ttsMaxChars: 500, // Per-request TTS cap
  evaluateMaxChars: 4000,
  sttTimeoutMs: 15_000,
  ttsTimeoutMs: 90_000, // Required 90s timeout for Sarvam's latest TTS model
  evaluateTimeoutMs: 20_000,
} as const;

export const SARVAM_LANGUAGE_CODES: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  te: "te-IN",
};

export interface SarvamConfigStatus {
  keyConfigured: boolean;
  liveRequested: boolean;
  liveReady: boolean;
}

export function getSarvamConfigStatus(): SarvamConfigStatus {
  const key = process.env.SARVAM_API_KEY?.trim() ?? "";
  const keyConfigured = key.length > 0;
  const liveRequested = process.env.SARVAM_LIVE_ENABLED === "true";
  return {
    keyConfigured,
    liveRequested,
    liveReady: keyConfigured && liveRequested,
  };
}

export function getSarvamApiKey(): string | null {
  const key = process.env.SARVAM_API_KEY?.trim() ?? "";
  return key.length > 0 ? key : null;
}
