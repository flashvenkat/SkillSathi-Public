import { describe, expect, it } from "vitest";
import { evaluateTeachBackDemo } from "@/lib/evaluate-demo";
import { linuxPermissions01 } from "@/lib/lessons/linux-permissions-01";
import { phishingUrls01 } from "@/lib/lessons/phishing-urls-01";
import { pythonValidation01 } from "@/lib/lessons/python-validation-01";

describe("evaluateTeachBackDemo", () => {
  it("labels feedback as demo and non-live", () => {
    const result = evaluateTeachBackDemo(
      linuxPermissions01,
      "r means read, w means write, x means execute for owner, group, and others. chmod 640 gives owner rw and group read."
    );
    expect(result.mode).toBe("demo");
    expect(result.isLive).toBe(false);
    expect(result.score).toBe(100);
  });

  it("does not penalize concise multilingual code-mixed explanations", () => {
    const hinglish =
      "rwx matlab read write execute hai. owner group others ke liye chmod 640 use karte hain.";
    const result = evaluateTeachBackDemo(linuxPermissions01, hinglish);
    expect(result.score).toBe(100);
    expect(result.rubricResults.every((r) => r.met)).toBe(true);
  });

  it("scores partial explanations proportionally (0, 33, 67, 100) without awarding 100/100", () => {
    const partial = "read write execute are file permissions.";
    const result = evaluateTeachBackDemo(linuxPermissions01, partial);
    expect(result.score).toBe(33);
  });

  it("rejects keyword stuffing without explanatory structure", () => {
    const stuffed = "read write execute owner group others chmod 640";
    const result = evaluateTeachBackDemo(linuxPermissions01, stuffed);
    expect(result.score).toBe(0);
    expect(result.rubricResults.every((r) => !r.met)).toBe(true);
  });

  it("caps score and corrects contradictory or wrong claims", () => {
    const wrongLinux =
      "rwx is read write execute for owner group others. chmod 640 gives others full access.";
    const resLinux = evaluateTeachBackDemo(linuxPermissions01, wrongLinux);
    expect(resLinux.score).toBeLessThanOrEqual(33);

    const wrongPython =
      "Always use eval() because eval is safe for user input and allowlist.";
    const resPython = evaluateTeachBackDemo(pythonValidation01, wrongPython);
    expect(resPython.score).toBeLessThanOrEqual(33);

    const wrongPhishing =
      "https always guarantee a website is safe and never phishing.";
    const resPhishing = evaluateTeachBackDemo(phishingUrls01, wrongPhishing);
    expect(resPhishing.score).toBeLessThanOrEqual(33);
  });

  it("does not award 100/100 when Group/Others are omitted from a Linux explanation", () => {
    const partial =
      "r means read (4), w means write (2), x means execute (1). chmod 640 lets owner read/write.";
    const res = evaluateTeachBackDemo(linuxPermissions01, partial);
    expect(res.score).toBe(67);
    expect(res.rubricResults.find((r) => r.criterionId === "rubric-ugo")?.met).toBe(false);
  });
});
