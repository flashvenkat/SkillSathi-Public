"use client";

import { Globe } from "lucide-react";
import { LANGUAGE_REGISTRY, type PlatformLanguage } from "@/lib/languages";

interface LanguageSelectorProps {
  language: PlatformLanguage;
  label: string;
  onChange: (lang: PlatformLanguage) => void;
}

const CORE_PILLS: { value: PlatformLanguage; nativeLabel: string; ariaLabel: string }[] = [
  { value: "en", nativeLabel: "EN", ariaLabel: "English" },
  { value: "hi", nativeLabel: "हिन्दी", ariaLabel: "हिन्दी" },
  { value: "te", nativeLabel: "తెలుగు", ariaLabel: "తెలుగు" },
];

export function LanguageSelector({
  language,
  label,
  onChange,
}: LanguageSelectorProps) {
  const isExtended = language !== "en" && language !== "hi" && language !== "te";

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="group"
      aria-label={label}
    >
      <span className="hidden text-xs font-medium uppercase tracking-wide text-ink-muted lg:inline">
        {label}
      </span>

      <div className="hidden rounded-lg border border-paper-border bg-paper-muted p-0.5 lg:inline-flex">
        {CORE_PILLS.map((opt) => {
          const active = language === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-label={opt.ariaLabel}
              aria-pressed={active}
              className={`inline-flex min-h-[38px] items-center rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                active
                  ? "border border-paper-border bg-paper-card text-terracotta shadow-sm"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {opt.nativeLabel}
            </button>
          );
        })}
      </div>

      <label className="relative inline-flex shrink-0 items-center">
        <span className="sr-only">All 11 languages</span>
        <Globe
          className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-terracotta sm:left-2.5"
          aria-hidden="true"
        />
        <select
          data-testid="platform-language-select"
          aria-label="All 11 languages"
          value={language}
          onChange={(e) => onChange(e.target.value as PlatformLanguage)}
          className={`min-h-[40px] w-[128px] rounded-xl border py-1.5 pl-7 pr-6 text-xs font-semibold transition-colors sm:w-auto sm:min-w-[168px] sm:rounded-lg sm:pl-8 sm:pr-7 sm:text-sm ${
            isExtended
              ? "border-terracotta bg-terracotta-soft text-terracotta shadow-sm"
              : "border-paper-border bg-paper-card text-ink hover:border-ink-subtle"
          }`}
        >
          {LANGUAGE_REGISTRY.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName === lang.nameEn
                ? lang.nativeName
                : `${lang.nativeName} (${lang.nameEn})`}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
