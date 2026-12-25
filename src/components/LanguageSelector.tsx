"use client";

import type { Language } from "@/lib/types";

interface LanguageSelectorProps {
  language: Language;
  label: string;
  onChange: (lang: Language) => void;
}

const OPTIONS: { value: Language; nativeLabel: string; code: string }[] = [
  { value: "en", nativeLabel: "English", code: "EN" },
  { value: "hi", nativeLabel: "हिन्दी", code: "HI" },
  { value: "te", nativeLabel: "తెలుగు", code: "TE" },
];

export function LanguageSelector({
  language,
  label,
  onChange,
}: LanguageSelectorProps) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <span className="text-xs font-medium uppercase tracking-wide text-ink-muted hidden sm:inline">
        {label}
      </span>
      <div className="inline-flex rounded-lg border border-paper-border bg-paper-muted p-0.5">
        {OPTIONS.map((opt) => {
          const active = language === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-paper-card text-terracotta shadow-sm border border-paper-border"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {opt.nativeLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
