import { labelConcept } from "@/lib/adaptive/engine";
import type { AdaptiveProgressRecord, LessonProgressRecord } from "@/lib/types";

export interface RevisionPlanDay {
  day: number;
  title: string;
  focusConcept: string;
  activity: string;
  practiceLabTask: string;
  goal: string;
  checkType: "lesson" | "lab" | "teach_back" | "quiz" | "transfer" | "review";
}

export type ExportAchievementStatus =
  | "independent_verified"
  | "assisted_hints_used"
  | "needs_remediation"
  | "in_progress"
  | "not_started";

export interface ExportAchievementSummary {
  status: ExportAchievementStatus;
  label: string;
  assisted: boolean;
  independent: boolean;
  masteryTier: string;
  hintsUsed: number;
  transferScore: number | null;
}

export interface PersonalRevisionPlan {
  lessonId: string;
  profileTag: string;
  generatedAt: string;
  source: "local_deterministic";
  coworkExportReady: true;
  coworkStatus: "verified_indus_workspace";
  privacyGuarantee: string;
  weakConcepts: string[];
  activeMisconceptions: string[];
  hintsUsed: number;
  achievementSummary?: ExportAchievementSummary;
  days: RevisionPlanDay[];
  milestone: string;
}

const LAB_TASK_BY_LESSON: Record<string, string> = {
  "linux-permissions-01": "Complete all 3 cumulative missions (secrets.env 600, team-config.yaml 640, backup.sh 700) in the Linux Lab.",
  "python-validation-01": "Run '', '0', '-5', 'abc', and eval() payloads in the Python Simulator using Predict First.",
  "phishing-urls-01": "Inspect every non-clickable .invalid link and the fictional Email Header Check in the Phishing Lab.",
};

const MISCONCEPTION_DRILL: Record<string, { title: string; task: string; goal: string }> = {
  chmod_777_overprivilege: {
    title: "Break the chmod 777 Habit",
    task: "Toggle 777 vs 600/640 in the Linux Lab and write one sentence naming who actually needs access.",
    goal: "Replace 777 with least-privilege modes for every mission file.",
  },
  chmod_640_misread: {
    title: "Fix chmod 640 Digit Reading",
    task: "Inspect owner=6 (rw-), group=4 (r--), others=0 (---) inside the Linux Lab.",
    goal: "Correctly explain that the final 0 blocks others completely.",
  },
  rwx_reversed: {
    title: "Reset r/w/x Bit Weights",
    task: "Practice toggling Read (4), Write (2), and Execute (1) individually to verify octal sums.",
    goal: "Recall r=4, w=2, x=1 accurately without notes.",
  },
  eval_unsafe: {
    title: "Replace eval() with Safe Parsing",
    task: "Test untrusted payloads in the Python Simulator and compare eval() vs int()/json.loads().",
    goal: "Explain why eval() enables arbitrary code execution.",
  },
  validation_dismissed: {
    title: "Trace Explicit Validation Steps",
    task: "Step through strip() -> int() -> ValueError -> bounds check on empty ('') and zero ('0') inputs.",
    goal: "Catch bad types and out-of-range values explicitly.",
  },
  https_means_safe: {
    title: "Separate HTTPS from Trustworthiness",
    task: "Compare fictional https:// phishing lookalikes right-to-left before the first '/'.",
    goal: "Explain why a padlock only encrypts transit, not identity.",
  },
};

/**
 * Generates a truly profile-specific, deterministic, privacy-preserving 7-day
 * Personal Revision Plan driven by diagnostic gaps, active misconceptions,
 * hint-assisted usage, teach-back score, transfer score, and spaced review band.
 * Zero PII, names, emails, recordings, or raw prose are included.
 */
export function buildSevenDayRevisionPlan(input: {
  lessonId: string;
  adaptive?: AdaptiveProgressRecord | null;
  progress?: LessonProgressRecord | null;
  now?: Date;
}): PersonalRevisionPlan {
  const { lessonId, adaptive, progress, now = new Date() } = input;
  const rawGaps =
    adaptive?.transferScore !== null && adaptive?.transferScore !== undefined
      ? adaptive.transferGapConcepts
      : adaptive?.diagnosticGapConcepts ?? [];
  const weakConcepts = rawGaps.map(labelConcept);

  const activeStates = (adaptive?.misconceptionStates ?? []).filter(
    (m) => m.status === "active"
  );
  const activeMisconceptions = activeStates.map((m) => m.label);
  const primaryMisconceptionCode = activeStates[0]?.code ?? null;
  const hintsUsed = adaptive?.hintsUsed ?? 0;
  const teachBackScore = progress?.lastTeachBackScore ?? null;
  const transferScore = adaptive?.transferScore ?? null;
  const band = progress?.review.band ?? null;

  const isMasteredClean =
    band === "mastered" &&
    weakConcepts.length === 0 &&
    activeMisconceptions.length === 0 &&
    hintsUsed === 0 &&
    (transferScore === null || transferScore === 100);

  const profileTag = isMasteredClean
    ? "retention_maintenance"
    : activeMisconceptions.length > 0
      ? "misconception_remediation"
      : hintsUsed > 0
        ? "hint_independence_building"
        : weakConcepts.length > 0
          ? "gap_closing"
          : transferScore === null
            ? "transfer_readiness"
            : "consolidation";

  const labTask =
    LAB_TASK_BY_LESSON[lessonId] ?? "Review key examples in the safe interactive lab.";

  const primaryFocus =
    weakConcepts[0] ?? activeMisconceptions[0] ?? (isMasteredClean ? "Spaced retention" : "Core synthesis");
  const secondaryFocus =
    weakConcepts[1] ??
    (hintsUsed > 0
      ? "Unaided recall (no hints)"
      : activeMisconceptions[1] ?? "Cross-scenario transfer");

  const miscDrill = primaryMisconceptionCode
    ? MISCONCEPTION_DRILL[primaryMisconceptionCode]
    : null;

  const days: RevisionPlanDay[] = [
    {
      day: 1,
      title: miscDrill
        ? miscDrill.title
        : weakConcepts.length > 0
          ? `Close Gap: ${weakConcepts[0]}`
          : isMasteredClean
            ? "Quick Retrieval Warm-Up"
            : "Core Concept Check",
      focusConcept: primaryFocus,
      activity: miscDrill
        ? miscDrill.task
        : weakConcepts.length > 0
          ? `Re-read the highlighted lesson section for "${weakConcepts[0]}" (5 min) and summarize its key rule.`
          : isMasteredClean
            ? "Write 2 key rules from memory before opening notes (3 min)."
            : "Review the 3 rubric criteria and match each to a concrete example.",
      practiceLabTask: labTask,
      goal: miscDrill
        ? miscDrill.goal
        : weakConcepts.length > 0
          ? `Recall the exact rule for "${weakConcepts[0]}" accurately without checking notes.`
          : "Confirm zero hesitation on foundational rules.",
      checkType: miscDrill ? "lab" : "lesson",
    },
    {
      day: 2,
      title:
        hintsUsed > 0
          ? `Rebuild Independence (${hintsUsed} hint(s) used)`
          : activeMisconceptions.length > 0
            ? "Misconception Contrast Drill"
            : "Applied Lab Practice",
      focusConcept:
        hintsUsed > 0
          ? "Unaided recall"
          : activeMisconceptions[0] ?? primaryFocus,
      activity:
        hintsUsed > 0
          ? `Re-attempt the ${hintsUsed} hint-assisted question concept(s) strictly with hints hidden.`
          : "Predict the outcome before toggling safe vs unsafe cases in the simulator.",
      practiceLabTask: labTask,
      goal:
        hintsUsed > 0
          ? "Answer correctly with 0 hints revealed."
          : "Distinguish safe defaults from common production mistakes.",
      checkType: "lab",
    },
    {
      day: 3,
      title:
        teachBackScore !== null && teachBackScore < 67
          ? `Retry Teach-Back (was ${teachBackScore}/100)`
          : "Teach-Back Verification",
      focusConcept: primaryFocus,
      activity:
        teachBackScore !== null && teachBackScore < 67
          ? `Target your missing rubric point(s) in 2–3 complete sentences (avoid bare keyword lists).`
          : "Explain the concept in EN, HI, TE, or code-mix as if teaching a classmate.",
      practiceLabTask: "Run Check / Prism Check and confirm zero contradictions flagged.",
      goal: "Hit 3/3 rubric criteria with zero contradictions.",
      checkType: "teach_back",
    },
    {
      day: 4,
      title:
        weakConcepts.length >= 2
          ? `Close Gap: ${weakConcepts[1]}`
          : isMasteredClean
            ? "Edge-Case Stress Test"
            : "Secondary Concept Drill",
      focusConcept: secondaryFocus,
      activity:
        weakConcepts.length >= 2
          ? `Focus exclusively on "${weakConcepts[1]}" and test its boundary case in the lab.`
          : "Walk through one tricky edge case (directory w+x, empty string '', or userinfo-redirect trick).",
      practiceLabTask: labTask,
      goal: `Explain why "${secondaryFocus}" matters in real systems.`,
      checkType: "lesson",
    },
    {
      day: 5,
      title:
        progress?.lastQuizResult && !progress.lastQuizResult.allCorrect
          ? `Fix Missed Quiz (${progress.lastQuizResult.correctCount}/${progress.lastQuizResult.totalQuestions})`
          : isMasteredClean
            ? "Interleaved Mixed Practice"
            : "Independent 5-Q Quiz",
      focusConcept:
        progress?.lastQuizResult && !progress.lastQuizResult.allCorrect
          ? "Missed quiz items"
          : "All lesson concepts",
      activity:
        progress?.lastQuizResult && !progress.lastQuizResult.allCorrect
          ? "Retake the 5-question quiz focusing on the previously missed item explanations."
          : "Attempt the 5-question deterministic quiz cleanly with no notes.",
      practiceLabTask: "Confirm every incorrect choice's explanation makes sense.",
      goal: "Score 5/5 (100%) independently.",
      checkType: "quiz",
    },
    {
      day: 6,
      title:
        transferScore !== null && transferScore < 100
          ? `Retake Transfer (was ${transferScore}%)`
          : transferScore === null
            ? "Complete First Transfer Check"
            : "Cross-Topic Transfer Challenge",
      focusConcept: "Unseen scenario transfer",
      activity:
        transferScore !== null && transferScore < 100
          ? "Re-take the 3-question Transfer Assessment targeting missed scenarios without hints."
          : transferScore === null
            ? "Take the 3 unseen Transfer scenarios to measure true Pre -> Post gain."
            : "Apply least privilege / validation / domain checks to a sibling SkillSathi module.",
      practiceLabTask: "Inspect Learning Impact Report delta and active misconception count.",
      goal:
        transferScore === 100 && hintsUsed === 0
          ? "Maintain 100% independent transfer on a second topic."
          : "Reach 3/3 (100%) independent transfer.",
      checkType: "transfer",
    },
    {
      day: 7,
      title:
        band === "mastered"
          ? "Long-Term Spacing Check"
          : band === "consolidate"
            ? "Consolidate -> Mastered Gate"
            : "Weekly Reset & Next Target",
      focusConcept:
        band === "mastered"
          ? "5 -> 14 -> 30d schedule"
          : band === "consolidate"
            ? "1 -> 3 -> 7d schedule"
            : "Immediate relearn loop",
      activity:
        band === "mastered"
          ? "Check your due review date (proposed 5->14->30d schedule) and export your plan if helpful."
          : "Verify your updated mastery band and schedule next week's top priority.",
      practiceLabTask: "Open a second built-in module once this skill shows zero active misconceptions.",
      goal:
        band === "mastered"
          ? "Retain Mastered status with zero active misconceptions."
          : "Advance toward Independent Mastery with 0 hints.",
      checkType: "review",
    },
  ];

  const milestone = isMasteredClean
    ? "Retention mode: all tracked concepts clear with 0 hints — follow Day 5–7 spaced checks."
    : `Profile: ${profileTag.replace(/_/g, " ")} — close ${weakConcepts.length} open gap(s), ${activeMisconceptions.length} misconception(s), and reduce ${hintsUsed} hint(s) to 0.`;

  return {
    lessonId,
    profileTag,
    generatedAt: now.toISOString(),
    source: "local_deterministic",
    coworkExportReady: true,
    coworkStatus: "verified_indus_workspace",
    privacyGuarantee:
      "Anonymized plan only: contains zero names, emails, account IDs, raw audio, or learner prose.",
    weakConcepts,
    activeMisconceptions,
    hintsUsed,
    days,
    milestone,
  };
}

export function formatRevisionPlanMarkdown(
  plan: PersonalRevisionPlan,
  achievement?: ExportAchievementSummary
): string {
  const effective = achievement ?? plan.achievementSummary;
  const lines = [
    `# SkillSathi 7-Day Personal Revision Plan (${plan.lessonId})`,
    ``,
    `- Profile: ${plan.profileTag}`,
    `- Generated: ${plan.generatedAt}`,
    `- Source: Local deterministic planner (zero-cost schema compatible with verified manual Sarvam Cowork skill skillsathi-revision-planner / skillsathi.cowork.v1)`,
    `- Privacy: ${plan.privacyGuarantee}`,
    `- Hints Used: ${effective?.hintsUsed ?? plan.hintsUsed}`,
    ...(effective
      ? [
          `- Achievement Status: ${effective.label} (${effective.status})`,
          `- Assisted (Hints Used): ${effective.assisted ? "yes" : "no"}`,
          `- Independent Mastery Verified: ${effective.independent ? "yes" : "no"}`,
          `- Mastery Tier: ${effective.masteryTier}`,
        ]
      : []),
    `- Milestone: ${plan.milestone}`,
    ``,
  ];
  for (const d of plan.days) {
    lines.push(`## Day ${d.day}: ${d.title}`);
    lines.push(`- **Focus**: ${d.focusConcept}`);
    lines.push(`- **Activity**: ${d.activity}`);
    lines.push(`- **Practice**: ${d.practiceLabTask}`);
    lines.push(`- **Goal**: ${d.goal}`);
    lines.push(``);
  }
  return lines.join("\n");
}
