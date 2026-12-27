import { describe, expect, it } from "vitest";
import {
  evaluatePermissionAttempt,
  evaluatePythonBoundaryInput,
  evaluateVivaMiddleDigitDrop,
} from "@/lib/fix-my-mistake";
import { parseOctalMode } from "@/lib/linux-permissions-model";

describe("Fix my mistake — Linux 640 / 650, Viva & Python boundary logic", () => {
  it("flags Answer B swapped matrix (460) against 640 with concrete consequences", () => {
    const res = evaluatePermissionAttempt(parseOctalMode("460")!, "640");
    expect(res.correct).toBe(false);
    expect(res.diffs.map((d) => `${d.role}.${d.bit}`).sort()).toEqual([
      "group.w",
      "owner.w",
    ]);
    expect(res.headlineConsequence.toLowerCase()).toContain("owner");
  });

  it("validates different transfer task 650 accurately", () => {
    expect(evaluatePermissionAttempt(parseOctalMode("650")!, "650").correct).toBe(true);
    const bad = evaluatePermissionAttempt(parseOctalMode("640")!, "650");
    expect(bad.correct).toBe(false);
    expect(bad.diffs).toHaveLength(1);
    expect(bad.diffs[0]?.role).toBe("group");
    expect(bad.diffs[0]?.bit).toBe("x");
  });

  it("evaluates unambiguous viva question (chmod 650 -> 640) across EN/HI/TE", () => {
    // Correct answers: execute permission (read remains)
    expect(
      evaluateVivaMiddleDigitDrop("Execute permission. Read remains.").correct
    ).toBe(true);
    expect(
      evaluateVivaMiddleDigitDrop("execute").correct
    ).toBe(true);
    expect(
      evaluateVivaMiddleDigitDrop("The group loses execute (x), while read stays.").correct
    ).toBe(true);
    expect(
      evaluateVivaMiddleDigitDrop("అమలు అనుమతి కోల్పోతుంది, చదవడం ఉంటుంది.").correct
    ).toBe(true);
    expect(
      evaluateVivaMiddleDigitDrop("चलाने की अनुमति खो देता है, पढ़ना रहता है।").correct
    ).toBe(true);

    // Wrong answers MUST fail cleanly
    expect(evaluateVivaMiddleDigitDrop("read").correct).toBe(false);
    expect(evaluateVivaMiddleDigitDrop("read permission").correct).toBe(false);
    expect(evaluateVivaMiddleDigitDrop("write permission").correct).toBe(false);
    expect(evaluateVivaMiddleDigitDrop("read and execute").correct).toBe(false);
    expect(evaluateVivaMiddleDigitDrop("all access").correct).toBe(false);
    expect(evaluateVivaMiddleDigitDrop("The owner loses write.").correct).toBe(false);
    expect(
      evaluateVivaMiddleDigitDrop("Execute remains, read is lost.").correct
    ).toBe(false);
  });

  it("handles Python boundary cases safely with zero eval()", () => {
    expect(evaluatePythonBoundaryInput("150").category).toBe("out_of_range");
    expect(evaluatePythonBoundaryInput("0").category).toBe("out_of_range");
    expect(evaluatePythonBoundaryInput(" 42 ").category).toBe("whitespace_trimmed_valid");
    expect(evaluatePythonBoundaryInput("eval('1+1')").category).toBe("unsafe_code");
    expect(evaluatePythonBoundaryInput("abc").category).toBe("invalid_type");
  });
});
