"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import {
  evaluatePermissionAttempt,
  evaluatePythonBoundaryInput,
  evaluateVivaMiddleDigitDrop,
  type FixAttemptEvaluation,
  type PythonBoundaryResult,
  type VivaCheckResult,
} from "@/lib/fix-my-mistake";
import type { PlatformLanguage } from "@/lib/languages";
import {
  matrixToOctal,
  matrixToSymbolic,
  parseOctalMode,
  PERMISSION_BITS,
  PERMISSION_ROLES,
  type PermissionBit,
  type PermissionMatrix,
  type PermissionRole,
} from "@/lib/linux-permissions-model";
import { toCoreLanguage } from "@/lib/locales/platform-ui";
import type {
  AdaptiveProgressRecord,
  FixMyMistakeProgressRecord,
} from "@/lib/types";

interface FixMyMistakeLabProps {
  language: PlatformLanguage;
  adaptive?: AdaptiveProgressRecord | null;
  savedState?: FixMyMistakeProgressRecord | null;
  onSaveState: (state: FixMyMistakeProgressRecord) => void;
  onHintUsed: () => void;
  onTransferEvent: (passed: boolean, hintsUsedOnTask: number) => void;
  onOpenMastery: () => void;
  onOpenTeachBack: () => void;
}

const WORKED_STEPS = [
  {
    digit: "6",
    role: "owner",
    bits: "rw- (4 + 2)",
    note: "First digit belongs to the file owner: read (4) + write (2) = 6. The owner can read and edit.",
  },
  {
    digit: "4",
    role: "group",
    bits: "r-- (4)",
    note: "Second digit belongs to the team group: read (4) only. Team members cannot edit.",
  },
  {
    digit: "0",
    role: "others",
    bits: "--- (0)",
    note: "Third digit belongs to everyone else: 0 means zero permissions (no read, write, or execute).",
  },
  {
    digit: "640",
    role: "all",
    bits: "-rw-r-----",
    note: "Together: chmod 640 keeps team-config.yaml editable by owner, readable by team, closed to others.",
  },
] as const;

const COPY = {
  en: {
    heading: "Fix My Mistake — Share a Team File Safely",
    subtitle:
      "Start with a real broken setup, see the exact consequence, replay a worked example, and prove you learned on a fresh file.",
    task1Title: "Step 1: Fix the broken team config (team-config.yaml)",
    task1Goal:
      "Goal: Owner can read and edit. Team group can only read. Everyone else gets no access.",
    task2Title: "Step 2: Fresh transfer challenge (team-report.sh)",
    task2Goal:
      "Goal: Owner can read and write. Team group can only read and execute. Everyone else gets no access.",
    checkBtn: "Check My Choice",
    hintBtn: "Show Hint (marks Assisted)",
    workedBtn: "Show me how 640 works",
    vivaHeading: "Step 3: Quick Viva Check (Offline Local Rule)",
    vivaPrompt:
      "Which permission does the group lose when chmod 650 changes to 640?",
    vivaPlaceholder: "Type your answer in English, Hindi, or Telugu...",
    pyHeading: "Bonus Boundary Check — Python Safe Numeric Input (1–100)",
    recordHeading: "Concept Map & Honest Learning Record",
  },
  hi: {
    heading: "मेरी गलती सुधारें — टीम फ़ाइल सुरक्षित साझा करें",
    subtitle:
      "गलत सेटअप से शुरू करें, असली असर देखें, उदाहरण दोहराएँ, और एक नई फ़ाइल पर समझ साबित करें।",
    task1Title: "चरण 1: गलत टीम कॉन्फ़िग सुधारें (team-config.yaml)",
    task1Goal:
      "लक्ष्य: मालिक पढ़ और बदल सके। टीम समूह केवल पढ़ सके। अन्य किसी को अनुमति न हो।",
    task2Title: "चरण 2: नई ट्रांसफ़र चुनौती (team-report.sh)",
    task2Goal:
      "लक्ष्य: मालिक पढ़ और लिख सके। टीम समूह केवल पढ़ और चला सके। अन्य किसी को अनुमति न हो।",
    checkBtn: "मेरा उत्तर जाँचें",
    hintBtn: "संकेत देखें (Assisted)",
    workedBtn: "640 कैसे काम करता है",
    vivaHeading: "चरण 3: छोटा वाइवा प्रश्न (ऑफ़लाइन नियम)",
    vivaPrompt:
      "जब chmod 650 बदलकर 640 होता है, तो समूह (group) कौन-सी अनुमति खो देता है?",
    vivaPlaceholder: "अपना उत्तर अंग्रेज़ी, हिंदी या तेलुगु में लिखें...",
    pyHeading: "बोनस सीमा जाँच — Python सुरक्षित संख्या इनपुट (1–100)",
    recordHeading: "कॉन्सेप्ट मैप और वास्तविक लर्निंग रिकॉर्ड",
  },
  te: {
    heading: "నా తప్పును సరిదిద్దండి — టీమ్ ఫైల్‌ను సురక్షితంగా పంచుకోండి",
    subtitle:
      "తప్పుగా ఉన్న సెటప్‌తో ప్రారంభించండి, ప్రభావాన్ని చూడండి, ఉదాహరణను మళ్లీ చూడండి, మరియు కొత్త ఫైల్‌పై మీ అవగాహనను నిరూపించండి.",
    task1Title: "దశ 1: తప్పుగా ఉన్న టీమ్ కాన్ఫిగ్‌ను సరిచేయండి (team-config.yaml)",
    task1Goal:
      "లక్ష్యం: యజమాని చదవగలరు మరియు మార్చగలరు. టీమ్ సమూహం మాత్రమే చదవగలదు. ఇతరులకు అనుమతి లేదు.",
    task2Title: "దశ 2: కొత్త ట్రాన్స్‌ఫర్ ఛాలెంజ్ (team-report.sh)",
    task2Goal:
      "లక్ష్యం: యజమాని చదవగలరు మరియు రాయగలరు. టీమ్ సమూహం మాత్రమే చదవగలదు మరియు అమలు చేయగలదు. ఇతరులకు అనుమతి లేదు.",
    checkBtn: "నా ఎంపికను తనిఖీ చేయండి",
    hintBtn: "హింట్ చూడండి (Assisted)",
    workedBtn: "640 ఎలా పనిచేస్తుందో చూడండి",
    vivaHeading: "దశ 3: చిన్న వైవా ప్రశ్న (ఆఫ్‌లైన్ నియమం)",
    vivaPrompt:
      "chmod 650 ను 640 కు మార్చినప్పుడు సమూహం (group) ఏ అనుమతిని కోల్పోతుంది?",
    vivaPlaceholder: "మీ సమాధానాన్ని ఇంగ్లీష్, హిందీ లేదా తెలుగులో వ్రాయండి...",
    pyHeading: "బోనస్ పరిధి తనిఖీ — Python సురక్షిత సంఖ్య ఇన్‌పుట్ (1–100)",
    recordHeading: "కాన్సెప్ట్ మ్యాప్ & వాస్తవ లెర్నింగ్ రికార్డ్",
  },
} as const;

const ROLE_TEXT: Record<PermissionRole, string> = {
  owner: "Owner (u)",
  group: "Team Group (g)",
  others: "Others (o)",
};

const BIT_TEXT: Record<PermissionBit, string> = {
  r: "Read (4)",
  w: "Edit (2)",
  x: "Execute (1)",
};

export function FixMyMistakeLab({
  language,
  adaptive,
  savedState,
  onSaveState,
  onHintUsed,
  onTransferEvent,
  onOpenMastery,
  onOpenTeachBack,
}: FixMyMistakeLabProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const t = COPY[toCoreLanguage(language)];

  // Step 1 starts at 460 — the EXACT owner/group swapped mistake from Answer B (or restores saved state across reloads).
  const initialM1 =
    savedState && parseOctalMode(savedState.task1Octal)
      ? parseOctalMode(savedState.task1Octal)!
      : parseOctalMode("460")!;
  const initialM2 =
    savedState && parseOctalMode(savedState.task2Octal)
      ? parseOctalMode(savedState.task2Octal)!
      : parseOctalMode("640")!;

  const [m1, setM1] = useState<PermissionMatrix>(() => initialM1);
  const [m1FirstOctal] = useState("460");
  const [eval1, setEval1] = useState<FixAttemptEvaluation | null>(() =>
    evaluatePermissionAttempt(initialM1, "640")
  );
  const [hint1Shown, setHint1Shown] = useState(() => Boolean(savedState?.task1HintShown));

  // Replayable worked example (respects prefers-reduced-motion)
  const [workedOpen, setWorkedOpen] = useState(false);
  const [workedPlaying, setWorkedPlaying] = useState(false);
  const [workedStep, setWorkedStep] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Step 2: DIFFERENT transfer task (team-report.sh -> expected 650, NEVER 640!)
  const [m2, setM2] = useState<PermissionMatrix>(() => initialM2);
  const [eval2, setEval2] = useState<FixAttemptEvaluation | null>(() =>
    savedState?.task2Attempted ? evaluatePermissionAttempt(initialM2, "650") : null
  );
  const [hint2Shown, setHint2Shown] = useState(() => Boolean(savedState?.task2HintShown));

  // Step 3: Offline viva follow-up (only non-sensitive pass/fail status persisted — zero raw learner prose!)
  const [vivaText, setVivaText] = useState("");
  const [vivaResult, setVivaResult] = useState<VivaCheckResult | null>(() =>
    savedState?.vivaAttempted
      ? savedState.vivaPassed
        ? {
            correct: true,
            feedback:
              "Correct (saved)! Changing chmod 650 (r-x) to 640 (r--) removes execute (1 / x) permission from the group. Read (4 / r) remains.",
          }
        : {
            correct: false,
            feedback:
              "Previous attempt needed review: compare 650 (group r-x) vs 640 (group r--). Execute (1 / x) is lost; read remains.",
          }
      : null
  );

  // Bonus: Python boundary case ("150", " 42 ", "eval(...)") — restore matching canonical sample on reload
  const sampleForSavedCategory =
    savedState?.pyLastCategory === "unsafe_code"
      ? "eval('1+1')"
      : savedState?.pyLastCategory === "whitespace_trimmed_valid"
        ? " 42 "
        : savedState?.pyLastCategory === "valid"
          ? "42"
          : savedState?.pyLastCategory === "invalid_type"
            ? "abc"
            : "150";
  const [pyInput, setPyInput] = useState(sampleForSavedCategory);
  const [pyResult, setPyResult] = useState<PythonBoundaryResult | null>(() =>
    savedState?.pyLastCategory
      ? {
          accepted: Boolean(savedState.pyLastAccepted),
          category: savedState.pyLastCategory,
          reason: savedState.pyLastAccepted
            ? `Saved check result: valid input (${savedState.pyLastCategory}).`
            : `Saved check result: rejected (${savedState.pyLastCategory}).`,
        }
      : null
  );

  function persistSnapshot(overrides?: Partial<FixMyMistakeProgressRecord>) {
    onSaveState({
      task1Octal: overrides?.task1Octal ?? matrixToOctal(m1),
      task1Passed: overrides?.task1Passed ?? Boolean(eval1?.correct),
      task1HintShown: overrides?.task1HintShown ?? hint1Shown,
      task2Octal: overrides?.task2Octal ?? matrixToOctal(m2),
      task2Attempted: overrides?.task2Attempted ?? eval2 !== null,
      task2Passed: overrides?.task2Passed ?? Boolean(eval2?.correct),
      task2HintShown: overrides?.task2HintShown ?? hint2Shown,
      vivaAttempted: overrides?.vivaAttempted ?? vivaResult !== null,
      vivaPassed: overrides?.vivaPassed ?? Boolean(vivaResult?.correct),
      pyLastCategory: overrides?.pyLastCategory ?? pyResult?.category ?? null,
      pyLastAccepted: overrides?.pyLastAccepted ?? (pyResult ? pyResult.accepted : null),
      updatedAt: new Date().toISOString(),
    });
  }

  const anyHintUsed = hint1Shown || hint2Shown || (adaptive?.hintsUsed ?? 0) > 0;

  useEffect(() => {
    headingRef.current?.focus();
    if (typeof window !== "undefined" && window.matchMedia) {
      setReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }
  }, []);

  useEffect(() => {
    if (!workedOpen || !workedPlaying || reducedMotion) return;
    const timer = window.setInterval(() => {
      setWorkedStep((prev) => {
        if (prev + 1 >= WORKED_STEPS.length) {
          setWorkedPlaying(false);
          return WORKED_STEPS.length - 1;
        }
        return prev + 1;
      });
    }, 3500);
    return () => window.clearInterval(timer);
  }, [workedOpen, workedPlaying, reducedMotion]);

  function toggleCell(
    setter: React.Dispatch<React.SetStateAction<PermissionMatrix>>,
    role: PermissionRole,
    bit: PermissionBit
  ) {
    setter((prev) => ({
      ...prev,
      [role]: { ...prev[role], [bit]: !prev[role][bit] },
    }));
  }

  function handleCheckTask1() {
    const res = evaluatePermissionAttempt(m1, "640");
    setEval1(res);
    persistSnapshot({ task1Octal: res.octal, task1Passed: res.correct });
  }

  function handleCheckTask2() {
    const res = evaluatePermissionAttempt(m2, "650");
    setEval2(res);
    persistSnapshot({
      task2Octal: res.octal,
      task2Attempted: true,
      task2Passed: res.correct,
    });
    onTransferEvent(res.correct, anyHintUsed ? 1 : 0);
  }

  function handleStartWorked() {
    setWorkedOpen(true);
    setWorkedStep(reducedMotion ? WORKED_STEPS.length - 1 : 0);
    setWorkedPlaying(!reducedMotion);
  }

  function renderGrid(
    testPrefix: string,
    matrix: PermissionMatrix,
    setter: React.Dispatch<React.SetStateAction<PermissionMatrix>>,
    evaluation: FixAttemptEvaluation | null
  ) {
    const wrongSet = new Set(
      (evaluation?.diffs ?? []).map((d) => `${d.role}.${d.bit}`)
    );
    return (
      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-paper-border text-xs uppercase tracking-wide text-ink-subtle">
              <th className="py-2 pr-3 font-semibold">Role</th>
              {PERMISSION_BITS.map((b) => (
                <th key={b} className="px-2 py-2 font-semibold">
                  {BIT_TEXT[b]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-border">
            {PERMISSION_ROLES.map((role) => (
              <tr key={role}>
                <td className="py-2.5 pr-3 font-semibold text-ink">
                  {ROLE_TEXT[role]}
                </td>
                {PERMISSION_BITS.map((bit) => {
                  const isWrong = wrongSet.has(`${role}.${bit}`);
                  return (
                    <td
                      key={bit}
                      data-cell-wrong={isWrong ? "true" : "false"}
                      className={`px-2 py-2.5 transition-colors ${
                        isWrong ? "rounded bg-terracotta-soft ring-1 ring-terracotta" : ""
                      }`}
                    >
                      <label className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 px-1">
                        <input
                          type="checkbox"
                          data-testid={`${testPrefix}-${role}-${bit}`}
                          checked={matrix[role][bit]}
                          onChange={() => toggleCell(setter, role, bit)}
                          aria-label={`${testPrefix} ${ROLE_TEXT[role]} ${BIT_TEXT[bit]}`}
                          className="h-5 w-5 accent-[#B94624]"
                        />
                        <span className="font-mono text-xs font-semibold text-ink-muted">
                          {matrix[role][bit] ? bit : "-"}
                        </span>
                      </label>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 font-mono text-xs text-ink-muted">
          Current mode:{" "}
          <strong className="text-terracotta" data-testid={`${testPrefix}-octal`}>
            {matrixToOctal(matrix)}
          </strong>{" "}
          ({matrixToSymbolic(matrix)}) — display-only, zero shell execution.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <Wrench className="h-5 w-5 text-terracotta" aria-hidden="true" />
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-2xl font-semibold tracking-tight text-ink focus:outline-none sm:text-3xl"
          >
            {t.heading}
          </h2>
          <span className="rounded-full bg-forest-soft px-2.5 py-0.5 text-[11px] font-semibold text-forest">
            Offline · ₹0 · Zero Shell Execution
          </span>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{t.subtitle}</p>
      </section>

      {/* STEP 1: Fix the broken 460 setup -> 640 */}
      <section
        data-testid="fix-task-1"
        className={`rounded-2xl p-6 shadow-sm transition-colors duration-200 sm:p-7 ${
          eval1?.correct
            ? "bg-paper-card ring-1 ring-forest-border"
            : "bg-paper-card ring-1 ring-transparent"
        }`}
      >
        <h3 className="text-base font-bold text-ink">{t.task1Title}</h3>
        <p className="mt-1 text-sm text-ink-muted">{t.task1Goal}</p>
        {renderGrid("task1", m1, setM1, eval1)}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="task1-check-btn"
            onClick={handleCheckTask1}
            className="min-h-[42px] rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-terracotta-hover sm:text-sm"
          >
            {t.checkBtn}
          </button>
          <button
            type="button"
            data-testid="task1-worked-btn"
            onClick={handleStartWorked}
            className="min-h-[42px] rounded-xl border border-paper-border bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-terracotta hover:text-terracotta sm:text-sm"
          >
            {t.workedBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!hint1Shown) {
                setHint1Shown(true);
                persistSnapshot({ task1HintShown: true });
                onHintUsed();
              }
            }}
            className="min-h-[42px] rounded-xl border border-ochre-border bg-ochre-soft px-3 py-2 text-xs font-semibold text-ochre sm:text-sm"
          >
            {t.hintBtn}
          </button>
        </div>

        {hint1Shown && (
          <p className="mt-3 rounded-lg border border-ochre-border bg-ochre-soft/60 px-3 py-2 text-xs text-ink">
            Hint (assisted): Owner and group are swapped in 460. Give owner <strong>Edit (2)</strong> and remove <strong>Edit (2)</strong> from team group.
          </p>
        )}

        {eval1 && (
          <div
            role="status"
            aria-live="polite"
            data-testid="task1-feedback"
            className={`mt-3 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
              eval1.correct
                ? "border-forest-border bg-forest-soft text-forest"
                : "border-terracotta bg-terracotta-soft text-terracotta"
            }`}
          >
            {eval1.correct ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{eval1.headlineConsequence}</span>
          </div>
        )}

        {/* Replayable 14s step-by-step worked example with Pause, Replay, Transcript & reduced-motion support */}
        {workedOpen && (
          <div
            data-testid="worked-example-player"
            className="mt-4 rounded-xl border border-paper-border bg-paper p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wide text-terracotta">
                Worked Example — Step {workedStep + 1} / {WORKED_STEPS.length}
                {reducedMotion ? " (Static Reduced-Motion View)" : ""}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {!reducedMotion && (
                  <button
                    type="button"
                    onClick={() => setWorkedPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 rounded border border-paper-border bg-paper-card px-2 py-1 text-[11px] font-semibold text-ink"
                  >
                    {workedPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{workedPlaying ? "Pause" : "Play"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setWorkedStep(0);
                    setWorkedPlaying(!reducedMotion);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-paper-border bg-paper-card px-2 py-1 text-[11px] font-semibold text-ink"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Replay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranscript((p) => !p)}
                  className="rounded border border-paper-border bg-paper-card px-2 py-1 text-[11px] font-semibold text-ink-muted"
                >
                  {showTranscript ? "Hide Transcript" : "Transcript"}
                </button>
              </div>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              {WORKED_STEPS.map((st, idx) => (
                <div
                  key={st.digit}
                  className={`rounded-lg border p-2.5 text-xs ${
                    reducedMotion || idx === workedStep
                      ? "border-terracotta bg-terracotta-soft/50 text-ink"
                      : "border-paper-border bg-paper-card text-ink-muted"
                  }`}
                >
                  <p className="font-mono text-base font-bold text-terracotta">{st.digit}</p>
                  <p className="font-semibold">{st.role}</p>
                  <p className="font-mono text-[11px]">{st.bits}</p>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-ink">{WORKED_STEPS[workedStep]!.note}</p>
            {showTranscript && (
              <ol className="mt-2 list-decimal space-y-1 border-t border-paper-border pt-2 pl-5 text-[11px] text-ink-muted">
                {WORKED_STEPS.map((st) => (
                  <li key={st.digit}>
                    <strong>{st.digit} ({st.role}):</strong> {st.note}
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </section>

      {/* STEP 2: Different Transfer Task (team-report.sh -> 650, NO answer shown!) */}
      <section
        data-testid="fix-task-2"
        className={`rounded-2xl p-6 shadow-sm transition-colors duration-200 sm:p-7 ${
          eval2?.correct
            ? "bg-paper-card ring-1 ring-forest-border"
            : "bg-paper-card ring-1 ring-transparent"
        }`}
      >
        <h3 className="text-base font-bold text-ink">{t.task2Title}</h3>
        <p className="mt-1 text-sm text-ink-muted">{t.task2Goal}</p>
        {renderGrid("task2", m2, setM2, eval2)}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            data-testid="task2-check-btn"
            onClick={handleCheckTask2}
            className="min-h-[42px] rounded-xl bg-forest px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:text-sm"
          >
            {t.checkBtn}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!hint2Shown) {
                setHint2Shown(true);
                persistSnapshot({ task2HintShown: true });
                onHintUsed();
              }
            }}
            className="min-h-[42px] rounded-xl border border-ochre-border bg-ochre-soft px-3 py-2 text-xs font-semibold text-ochre sm:text-sm"
          >
            {t.hintBtn}
          </button>
        </div>

        {hint2Shown && (
          <p className="mt-3 rounded-lg border border-ochre-border bg-ochre-soft/60 px-3 py-2 text-xs text-ink">
            Hint (assisted): Only the team group&apos;s script-run permission needs to change from the previous file.
          </p>
        )}

        {eval2 && (
          <div
            role="status"
            aria-live="polite"
            data-testid="task2-feedback"
            className={`mt-3 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
              eval2.correct
                ? "border-forest-border bg-forest-soft text-forest"
                : "border-terracotta-border bg-terracotta-soft text-terracotta"
            }`}
          >
            {eval2.correct
              ? anyHintUsed
                ? "Correct (Assisted — hint revealed). Try again later without hints for independent verification."
                : "Independent transfer verified! You correctly configured team-report.sh."
              : eval2.headlineConsequence}
          </div>
        )}
      </section>

      {/* STEP 3: Viva-style offline follow-up */}
      <section className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink">{t.vivaHeading}</h3>
          <span className="rounded-full border border-paper-border bg-paper px-2.5 py-0.5 text-[10px] font-semibold text-ink-muted">
            Local Deterministic Rule (Not Live Sarvam)
          </span>
        </div>
        <p className="mt-1.5 text-sm text-ink">{t.vivaPrompt}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = evaluateVivaMiddleDigitDrop(vivaText);
            setVivaResult(res);
            persistSnapshot({ vivaAttempted: true, vivaPassed: res.correct });
          }}
          className="mt-3 flex flex-wrap gap-2"
        >
          <label htmlFor="viva-middle-digit" className="sr-only">
            {t.vivaPrompt}
          </label>
          <input
            id="viva-middle-digit"
            type="text"
            maxLength={220}
            value={vivaText}
            onChange={(e) => setVivaText(e.target.value)}
            placeholder={t.vivaPlaceholder}
            className="min-w-0 flex-1 rounded-lg border border-paper-border bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
          <button
            type="submit"
            data-testid="viva-check-btn"
            className="rounded-lg bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
          >
            Check Answer
          </button>
        </form>
        {vivaResult && (
          <p
            role="status"
            aria-live="polite"
            data-testid="viva-feedback"
            className={`mt-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              vivaResult.correct
                ? "border-forest-border bg-forest-soft text-forest"
                : "border-terracotta-border bg-terracotta-soft text-terracotta"
            }`}
          >
            {vivaResult.feedback}
          </p>
        )}
      </section>

      {/* Bonus Python boundary case reusing safe deterministic validation */}
      <section className="rounded-xl border border-paper-border bg-paper-card p-5 shadow-sm sm:p-6">
        <h3 className="text-base font-bold text-ink">{t.pyHeading}</h3>
        <p className="mt-1 text-xs text-ink-muted">
          Test an unseen boundary input (try <code>150</code>, <code>&nbsp;42&nbsp;</code>, <code>0</code>, or <code>eval(&apos;1+1&apos;)</code>). Zero code is ever executed.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = evaluatePythonBoundaryInput(pyInput);
            setPyResult(res);
            persistSnapshot({ pyLastCategory: res.category, pyLastAccepted: res.accepted });
          }}
          className="mt-3 flex flex-wrap gap-2"
        >
          <label htmlFor="py-boundary-input" className="sr-only">
            Test numeric input between 1 and 100
          </label>
          <input
            id="py-boundary-input"
            type="text"
            maxLength={80}
            value={pyInput}
            onChange={(e) => setPyInput(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-paper-border bg-paper px-3 py-2 font-mono text-xs text-ink focus:border-terracotta"
          />
          <button
            type="submit"
            data-testid="py-boundary-btn"
            className="rounded-lg border border-paper-border bg-paper px-4 py-2 text-xs font-semibold text-ink hover:border-terracotta hover:text-terracotta"
          >
            Validate Safely
          </button>
        </form>
        {pyResult && (
          <p
            role="status"
            aria-live="polite"
            data-testid="py-boundary-feedback"
            className={`mt-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
              pyResult.accepted
                ? "border-forest-border bg-forest-soft text-forest"
                : "border-terracotta-border bg-terracotta-soft text-terracotta"
            }`}
          >
            {pyResult.reason}
          </p>
        )}
      </section>

      {/* Honest Learning Record & Concept Map (strictly real session events!) */}
      <section
        data-testid="honest-learning-record"
        className="rounded-xl border border-paper-border bg-paper p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">{t.recordHeading}</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenTeachBack}
              className="rounded-md border border-paper-border bg-paper-card px-2.5 py-1 text-xs font-semibold text-ink hover:border-terracotta"
            >
              Open Teach-Back →
            </button>
            <button
              type="button"
              onClick={onOpenMastery}
              className="rounded-md bg-forest px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90"
            >
              View Mastery Report →
            </button>
          </div>
        </div>
        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-paper-border bg-paper-card p-3">
            <dt className="text-ink-subtle">First Attempt (team-config.yaml)</dt>
            <dd className="mt-1 font-mono font-semibold text-ink">
              {m1FirstOctal} (swapped owner/group)
            </dd>
          </div>
          <div className="rounded-lg border border-paper-border bg-paper-card p-3">
            <dt className="text-ink-subtle">Concrete Misconception</dt>
            <dd className="mt-1 font-semibold text-ink">
              {eval1?.correct ? "Fixed on simulator" : "Active: owner/group swap on 640"}
            </dd>
          </div>
          <div className="rounded-lg border border-paper-border bg-paper-card p-3">
            <dt className="text-ink-subtle">Support / Hints Used</dt>
            <dd className="mt-1 font-semibold text-ink">
              {anyHintUsed ? "Assisted (hint revealed)" : "None (independent)"}
            </dd>
          </div>
          <div className="rounded-lg border border-paper-border bg-paper-card p-3">
            <dt className="text-ink-subtle">Fresh Transfer (team-report.sh)</dt>
            <dd className="mt-1 font-semibold text-ink">
              {eval2 === null
                ? "Not attempted"
                : eval2.correct
                  ? anyHintUsed
                    ? "Correct (assisted)"
                    : "Verified (independent)"
                  : "Incorrect — retry needed"}
            </dd>
          </div>
          <div className="rounded-lg border border-paper-border bg-paper-card p-3">
            <dt className="text-ink-subtle">Viva Check (650 → 640)</dt>
            <dd className="mt-1 font-semibold text-ink">
              {vivaResult === null
                ? "Not attempted"
                : vivaResult.correct
                  ? "Correct"
                  : "Needs review"}
            </dd>
          </div>
          <div className="rounded-lg border border-paper-border bg-paper-card p-3">
            <dt className="text-ink-subtle">Saved Diagnostic Score</dt>
            <dd className="mt-1 font-semibold text-ink">
              {adaptive?.diagnosticScore !== null && adaptive?.diagnosticScore !== undefined
                ? `${adaptive.diagnosticScore}%`
                : "Not attempted"}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
