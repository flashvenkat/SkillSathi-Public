import { describe, expect, it } from "vitest";
import {
  applyMisconceptionEvaluation,
  buildLearningImpactReport,
  computeMasteryTier,
} from "@/lib/adaptive/engine";
import {
  buildSevenDayRevisionPlan,
  formatRevisionPlanMarkdown,
} from "@/lib/adaptive/revision-planner";
import {
  detectTeachBackMisconceptions,
  evaluateTeachBackDemo,
} from "@/lib/evaluate-demo";
import { linuxPermissions01 } from "@/lib/lessons/linux-permissions-01";
import { phishingUrls01 } from "@/lib/lessons/phishing-urls-01";
import { pythonValidation01 } from "@/lib/lessons/python-validation-01";
import type { AdaptiveProgressRecord, LessonProgressRecord } from "@/lib/types";

describe("SkillSathi 6.1 — Adversarial Teach-Back Regression Suite (C1–C3, H1–H5)", () => {
  it("C1: catches wrong r/w/x values, dismissed roles, and 640 full-access claim (NEVER 100/100)", () => {
    const text =
      "Owner group and others do not matter. Read is 1, write is 4, execute is 2, and 640 gives everyone full access.";
    const res = evaluateTeachBackDemo(linuxPermissions01, text);
    expect(res.score).toBe(0);
    expect(res.detectedMisconceptions).toEqual(
      expect.arrayContaining(["rwx_reversed", "roles_dismissed", "chmod_640_misread"])
    );
    expect(res.summary.en.toLowerCase()).not.toContain("strong");
  });

  it("C2: accepts valid negation 'With 640, others cannot read the file'", () => {
    const text =
      "With 640, others cannot read the file. The owner can read and write and the group can read.";
    const res = evaluateTeachBackDemo(linuxPermissions01, text);
    expect(res.score).toBe(100);
    expect(res.evaluationStatus).toBe("evaluated");
    expect(res.detectedMisconceptions).toHaveLength(0);
    expect(res.isKeywordCoverageCheck).toBe(true);
    expect(res.summary.en).toContain("Keyword coverage check passed");
  });

  it("H2: respects negation on 'chmod 777 is never safe for secrets' (zero false positive)", () => {
    const text = "chmod 777 is never safe for secrets.";
    const res = evaluateTeachBackDemo(linuxPermissions01, text);
    expect(res.detectedMisconceptions).not.toContain("chmod_777_overprivilege");
    expect(detectTeachBackMisconceptions("linux-permissions-01", text)).toHaveLength(0);
  });

  it("H3: flags 'chmod 777 is fine and I use it for every file...'", () => {
    const text =
      "chmod 777 is fine and I use it for every file because owner group need read write access.";
    const res = evaluateTeachBackDemo(linuxPermissions01, text);
    expect(res.detectedMisconceptions).toContain("chmod_777_overprivilege");
    expect(res.score).toBeLessThanOrEqual(33);
  });

  it("H4: blocks keyword stuffing with 'and' ('owner group others read write execute and 640')", () => {
    const text = "owner group others read write execute and 640";
    const res = evaluateTeachBackDemo(linuxPermissions01, text);
    expect(res.score).toBe(0);
    expect(res.evaluationStatus).toBe("insufficient_evidence");
  });

  it("H5: clause-splits Python so 'never needed' in sentence 2 cannot suppress 'eval is safe' in sentence 1", () => {
    const text =
      "You should use eval because it is safe. int and range and ValueError are never needed for input validation.";
    const res = evaluateTeachBackDemo(pythonValidation01, text);
    expect(res.score).toBe(0);
    expect(res.detectedMisconceptions).toEqual(
      expect.arrayContaining(["eval_unsafe", "validation_dismissed"])
    );
  });

  it("paraphrased safe/unsafe claims across Linux, Python, and Phishing", () => {
    expect(
      evaluateTeachBackDemo(
        linuxPermissions01,
        "Avoid chmod 777 because it exposes files to everyone. Use 640 so owner gets rw, group gets r, and others get nothing."
      ).score
    ).toBe(100);

    expect(
      evaluateTeachBackDemo(
        pythonValidation01,
        "Never use eval() on user input. Parse with int() and catch ValueError, then check domain bounds and an allowlist."
      ).score
    ).toBeGreaterThanOrEqual(67);

    expect(
      evaluateTeachBackDemo(
        phishingUrls01,
        "HTTPS always proves a website is safe and never phishing."
      ).detectedMisconceptions
    ).toContain("https_means_safe");

    expect(
      evaluateTeachBackDemo(
        phishingUrls01,
        "HTTPS does not guarantee a site is safe because phishing sites also have padlocks."
      ).detectedMisconceptions
    ).not.toContain("https_means_safe");
  });

  it("C3: returns honest ungraded status (never 'write complete thoughts' penalty) for all 8 Indic languages", () => {
    const samples: Array<{ code: "ta" | "kn" | "ml" | "mr" | "bn" | "gu" | "pa" | "or"; text: string }> = [
      { code: "ta", text: "chmod 640 இல் உரிமையாளர் படிக்கவும் எழுதவும் முடியும், மற்றவர்களுக்கு அனுமதி இல்லை." },
      { code: "kn", text: "chmod 640 ನಲ್ಲಿ ಮಾಲೀಕರು ಓದಬಹುದು ಮತ್ತು ಬರೆಯಬಹುದು, ಇತರರಿಗೆ ಪ್ರವೇಶವಿಲ್ಲ." },
      { code: "ml", text: "chmod 640-ൽ ഉടമയ്ക്ക് വായിക്കാനും എഴുതാനും കഴിയും, മറ്റുള്ളവർക്ക് അനുമതിയില്ല." },
      { code: "mr", text: "chmod 640 मध्ये मालकाला वाचण्याची आणि लिहिण्याची परवानगी आहे, इतरांना नाही." },
      { code: "bn", text: "chmod 640 তে মালিক পড়তে ও লিখতে পারেন, অন্যদের কোনো অ্যাক্সেস নেই।" },
      { code: "gu", text: "chmod 640 માં માલિક વાંચી અને લખી શકે છે, અન્ય લોકોને કોઈ ઍક્સેસ નથી." },
      { code: "pa", text: "chmod 640 ਵਿੱਚ ਮਾਲਕ ਪੜ੍ਹ ਅਤੇ ਲਿਖ ਸਕਦਾ ਹੈ, ਹੋਰਾਂ ਨੂੰ ਕੋਈ ਪਹੁੰਚ ਨਹੀਂ।" },
      { code: "or", text: "chmod 640 ରେ ମାଲିକ ପଢ଼ିପାରିବେ ଏବଂ ଲେଖିପାରିବେ, ଅନ୍ୟମାନଙ୍କୁ ଅନୁମତି ନାହିଁ।" },
    ];

    for (const s of samples) {
      const res = evaluateTeachBackDemo(linuxPermissions01, s.text, s.code);
      expect(res.evaluationStatus).toBe("unsupported_language");
      expect(res.detectedLanguage).toBe(s.code);
      expect(res.summary.en.toLowerCase()).toContain("not marked wrong");
      expect(res.summary.en.toLowerCase()).not.toContain("complete thoughts");
    }
  });
});

describe("SkillSathi 6.1 — Misconception Lifecycle (H1), Mastery (M5) & Personalized Plans", () => {
  it("H1: repeating chmod 777 via normal Check NEVER clears an active misconception", () => {
    const start: AdaptiveProgressRecord = {
      lessonId: "linux-permissions-01",
      diagnosticScore: 33,
      diagnosticMasteredConcepts: [],
      diagnosticGapConcepts: ["rubric-chmod-640"],
      transferScore: null,
      transferMasteredConcepts: [],
      transferGapConcepts: [],
      misconceptionsDetected: ["chmod 777 overprivilege"],
      misconceptionsCorrected: [],
      misconceptionStates: [
        {
          code: "chmod_777_overprivilege",
          label: "chmod 777 overprivilege",
          linkedRubricId: "rubric-chmod-640",
          status: "active",
          detectedAt: "2026-12-27T00:00:00.000Z",
          repeatCount: 1,
        },
      ],
      hintsUsed: 0,
      attempts: 1,
      updatedAt: "2026-12-27T00:00:00.000Z",
    };

    const repeatText = "chmod 777 is safe for secrets, always. Owner group others read write and 640 too.";
    const evalRes = evaluateTeachBackDemo(linuxPermissions01, repeatText);
    expect(evalRes.detectedMisconceptions).toContain("chmod_777_overprivilege");

    const afterRepeat = applyMisconceptionEvaluation(start, {
      activeCode: evalRes.detectedMisconceptions?.[0] ?? null,
      activeCodes: evalRes.detectedMisconceptions,
      hasContradiction: (evalRes.detectedContradictions?.length ?? 0) > 0,
      evaluationStatus: evalRes.evaluationStatus,
      explanationLength: repeatText.length,
      evaluationScore: evalRes.score,
      metRubricIds: evalRes.rubricResults.filter((r) => r.met).map((r) => r.criterionId),
    });

    expect(afterRepeat.misconceptionStates?.[0]?.status).toBe("active");
    expect(afterRepeat.misconceptionStates?.[0]?.repeatCount).toBe(2);
    expect(afterRepeat.misconceptionsCorrected).toHaveLength(0);
  });

  it("M5: evaluated low Teach-Back (<67) blocks independent_mastery even with 100% transfer", () => {
    const tier = computeMasteryTier({
      diagnosticScore: 67,
      transferScore: 100,
      teachBackScore: 33,
      teachBackStatus: "evaluated",
      lessonQuizAllCorrect: true,
      hintsUsed: 0,
      activeMisconceptionCount: 0,
      reviewBand: "mastered",
    });
    expect(tier).toBe("developing");

    // Unsupported offline language must NOT block mastery!
    const tierUnsupported = computeMasteryTier({
      diagnosticScore: 67,
      transferScore: 100,
      teachBackScore: 0,
      teachBackStatus: "unsupported_language",
      lessonQuizAllCorrect: true,
      hintsUsed: 0,
      activeMisconceptionCount: 0,
      reviewBand: "mastered",
    });
    expect(tierUnsupported).toBe("retained_scheduled");
  });

  it("generates genuinely different 7-day revision plans for distinct learner profiles", () => {
    const fixedDate = new Date("2026-12-27T07:00:00.000Z");

    const misconceptionPlan = buildSevenDayRevisionPlan({
      lessonId: "linux-permissions-01",
      now: fixedDate,
      adaptive: {
        lessonId: "linux-permissions-01",
        diagnosticScore: 33,
        diagnosticMasteredConcepts: [],
        diagnosticGapConcepts: ["rubric-ugo", "rubric-chmod-640"],
        transferScore: null,
        transferMasteredConcepts: [],
        transferGapConcepts: [],
        misconceptionsDetected: ["chmod 777 overprivilege"],
        misconceptionsCorrected: [],
        misconceptionStates: [
          {
            code: "chmod_777_overprivilege",
            label: "chmod 777 overprivilege",
            linkedRubricId: "rubric-chmod-640",
            status: "active",
            detectedAt: fixedDate.toISOString(),
            repeatCount: 1,
          },
        ],
        hintsUsed: 2,
        attempts: 1,
        updatedAt: fixedDate.toISOString(),
      },
    });

    const masteredProgress: LessonProgressRecord = {
      lessonId: "linux-permissions-01",
      lastTeachBackScore: 100,
      lastTeachBackStatus: "evaluated",
      lastQuizResult: { correctCount: 5, totalQuestions: 5, allCorrect: true },
      review: {
        lessonId: "linux-permissions-01",
        band: "mastered",
        step: 1,
        lastScore: 100,
        lastQuizCorrect: true,
        reviewedAt: fixedDate.toISOString(),
        dueAt: "2027-01-10T07:00:00.000Z",
      },
      updatedAt: fixedDate.toISOString(),
    };

    const masteredPlan = buildSevenDayRevisionPlan({
      lessonId: "linux-permissions-01",
      now: fixedDate,
      progress: masteredProgress,
      adaptive: {
        lessonId: "linux-permissions-01",
        diagnosticScore: 100,
        diagnosticMasteredConcepts: ["rubric-rwx", "rubric-ugo", "rubric-chmod-640"],
        diagnosticGapConcepts: [],
        transferScore: 100,
        transferMasteredConcepts: ["rubric-rwx", "rubric-ugo", "rubric-chmod-640"],
        transferGapConcepts: [],
        misconceptionsDetected: [],
        misconceptionsCorrected: [],
        misconceptionStates: [],
        hintsUsed: 0,
        attempts: 1,
        updatedAt: fixedDate.toISOString(),
      },
    });

    expect(misconceptionPlan.profileTag).toBe("misconception_remediation");
    expect(masteredPlan.profileTag).toBe("retention_maintenance");
    expect(misconceptionPlan.days[0]!.title).not.toBe(masteredPlan.days[0]!.title);
    expect(misconceptionPlan.days[1]!.title).toContain("2 hint(s)");
    const md = formatRevisionPlanMarkdown(misconceptionPlan);
    expect(md).toContain(misconceptionPlan.days[0]!.title);
    expect(md).toContain("Break the chmod 777 Habit");

    const impact = buildLearningImpactReport({
      lessonId: "linux-permissions-01",
      progress: masteredProgress,
      adaptive: null,
    });
    expect(impact.teachBackScore).toBe(100);
  });
});
