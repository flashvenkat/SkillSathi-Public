import { describe, expect, it } from "vitest";
import verifiedSample from "../../../public/evidence/cowork-verified-sample.json";
import {
  buildCoworkInputPayload,
  CoworkOutputPlanSchema,
} from "@/lib/sarvam/cowork";

describe("Sarvam Cowork integration contract (skillsathi.cowork.v1)", () => {
  it("validates the real live-verified Cowork output sample strictly", () => {
    const parsed = CoworkOutputPlanSchema.safeParse(verifiedSample);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.schemaVersion).toBe("skillsathi.cowork.v1");
      expect(parsed.data.plan).toHaveLength(7);
      expect(parsed.data.focusOrder[0]?.concept).toBe("Owner / Group / Others scope");
      expect(parsed.data.safety).toMatch(/no chmod 777/i);
    }
  });

  it("builds an anonymized zero-PII Cowork diagnostic payload", () => {
    const payload = buildCoworkInputPayload({
      lessonId: "linux-permissions-01",
      language: "en",
      adaptive: {
        lessonId: "linux-permissions-01",
        diagnosticScore: 33,
        diagnosticMasteredConcepts: ["rubric-rwx"],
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
            detectedAt: "2026-12-27T03:00:00.000Z",
            repeatCount: 1,
          },
        ],
        hintsUsed: 1,
        updatedAt: "2026-12-27T03:00:00.000Z",
      },
    });
    const serialized = JSON.stringify(payload);
    expect(payload.schemaVersion).toBe("skillsathi.v1");
    expect(payload.weakConcepts).toEqual([
      "Owner / Group / Others scope",
      "Least-privilege chmod choice",
    ]);
    expect(serialized).not.toContain("@");
    expect(serialized.toLowerCase()).not.toContain("majjari");
  });
});
