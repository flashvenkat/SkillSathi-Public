import { z } from "zod";
import { labelConcept } from "@/lib/adaptive/engine";
import type { AdaptiveProgressRecord } from "@/lib/types";

/**
 * Sarvam Cowork integration contract (schemaVersion: "skillsathi.cowork.v1").
 * Genuine live agent verified on Dec 27, 2026 inside Indus Cowork Playground:
 *   Agent: "SkillSathi Learning Operations Agent"
 *   Skill: "skillsathi-revision-planner"
 *   Cost:  ₹0.00 (Cowork included, free to use on Pay As You Go)
 * Privacy: Only anonymized lessonId, scores, concept IDs, misconception codes,
 * and hintsUsed are ever exported — zero names, emails, audio, or raw prose.
 */

export const CoworkInputPayloadSchema = z.object({
  schemaVersion: z.literal("skillsathi.v1"),
  lessonId: z.string().min(1).max(80),
  language: z.string().min(2).max(12),
  diagnosticScore: z.number().finite().min(0).max(100),
  weakConcepts: z.array(z.string().min(1).max(120)).max(12),
  activeMisconceptions: z.array(z.string().min(1).max(120)).max(12),
  hintsUsed: z.number().int().min(0).max(999),
});

export type CoworkInputPayload = z.infer<typeof CoworkInputPayloadSchema>;

export const CoworkOutputPlanSchema = z.object({
  schemaVersion: z.literal("skillsathi.cowork.v1"),
  lessonId: z.string().min(1),
  diagnosticScore: z.number().finite().min(0).max(100),
  hintsUsed: z.number().int().min(0),
  weakConcepts: z.array(z.string().min(1)),
  activeMisconceptions: z.array(z.string().min(1)),
  focusOrder: z
    .array(
      z.object({
        rank: z.number().int().positive(),
        concept: z.string().min(1),
        tip: z.string().min(1),
      })
    )
    .min(1),
  misconceptionFix: z.record(z.string(), z.string()),
  plan: z
    .array(
      z.object({
        day: z.number().int().min(1).max(7),
        focus: z.string().min(1),
        lab: z.string().min(1),
      })
    )
    .length(7),
  safety: z.string().min(1),
});

export type CoworkOutputPlan = z.infer<typeof CoworkOutputPlanSchema>;

export function buildCoworkInputPayload(input: {
  lessonId: string;
  language: string;
  adaptive?: AdaptiveProgressRecord | null;
}): CoworkInputPayload {
  const { lessonId, language, adaptive } = input;
  const rawGaps =
    adaptive?.transferScore !== null && adaptive?.transferScore !== undefined
      ? adaptive.transferGapConcepts
      : adaptive?.diagnosticGapConcepts ?? [];
  const activeMisconceptions = (adaptive?.misconceptionStates ?? [])
    .filter((m) => m.status === "active")
    .map((m) => m.label);

  return CoworkInputPayloadSchema.parse({
    schemaVersion: "skillsathi.v1",
    lessonId,
    language,
    diagnosticScore: adaptive?.diagnosticScore ?? 0,
    weakConcepts: rawGaps.map(labelConcept),
    activeMisconceptions,
    hintsUsed: adaptive?.hintsUsed ?? 0,
  });
}

export const COWORK_VERIFIED_META = {
  agentName: "SkillSathi Learning Operations Agent",
  skillName: "skillsathi-revision-planner",
  verifiedDate: "2026-12-27",
  billingDeltaInr: 0,
  schemaVersion: "skillsathi.cowork.v1",
  evidenceScreenshot: "/evidence/cowork-agent-verified.png",
  evidenceJson: "/evidence/cowork-verified-sample.json",
} as const;
