import { NextResponse } from "next/server";
import { z } from "zod";
import { getLessonById } from "@/lib/lessons";
import { getSarvamConfigStatus } from "@/lib/sarvam/config";
import {
  isAuthorizedDemoRequest,
  isKillSwitchActive,
} from "@/lib/sarvam/demo-auth";
import { generateStudyPlanWithCowork } from "@/lib/sarvam/managed-agents";
import {
  checkAndAcquireRequestSlot,
  extractSessionKey,
  releaseRequestSlot,
  tryConsumeGlobalLiveCall,
} from "@/lib/sarvam/rate-limit";
import type { AdaptiveProgressRecord, LessonProgressRecord } from "@/lib/types";

const PlatformLangEnum = z.enum([
  "en",
  "hi",
  "te",
  "ta",
  "kn",
  "ml",
  "mr",
  "bn",
  "gu",
  "pa",
  "or",
]);

const CoworkPlanRequestSchema = z.object({
  lessonId: z.string().min(1).max(80),
  language: PlatformLangEnum.default("en"),
  preference: z.string().max(180).optional(),
  sessionId: z.string().max(120).nullable().optional(),
  requireLive: z.boolean().optional(),
  adaptive: z
    .object({
      diagnosticScore: z.number().finite().min(0).max(100).nullable().optional(),
      diagnosticGapConcepts: z.array(z.string().max(120)).max(12).optional(),
      transferScore: z.number().finite().min(0).max(100).nullable().optional(),
      transferGapConcepts: z.array(z.string().max(120)).max(12).optional(),
      hintsUsed: z.number().int().min(0).max(999).optional(),
      misconceptionStates: z
        .array(
          z.object({
            code: z.string().max(80),
            label: z.string().max(120),
            status: z.enum(["active", "corrected"]),
          })
        )
        .max(12)
        .optional(),
    })
    .nullable()
    .optional(),
  lastQuizResult: z
    .object({
      correctCount: z.number().int().min(0).max(20),
      totalQuestions: z.number().int().min(1).max(20),
      allCorrect: z.boolean(),
    })
    .nullable()
    .optional(),
});

export async function POST(request: Request) {
  const authorized = isAuthorizedDemoRequest(request);
  const killSwitch = isKillSwitchActive();
  const liveReady = getSarvamConfigStatus().liveReady;

  try {
    const body: unknown = await request.json();
    const parsed = CoworkPlanRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          source: "local_deterministic",
          isLive: false,
          authorized,
          error: "Invalid study plan request. Provide a valid lessonId and optional preference (<= 180 chars).",
        },
        { status: 400 }
      );
    }

    const lesson = getLessonById(parsed.data.lessonId);
    if (!lesson) {
      return NextResponse.json(
        {
          ok: false,
          source: "local_deterministic",
          isLive: false,
          authorized,
          error: "Only built-in verified lessons are supported for Cowork study plans.",
        },
        { status: 404 }
      );
    }

    const adaptiveHint: AdaptiveProgressRecord | null = parsed.data.adaptive
      ? {
          lessonId: lesson.id,
          diagnosticScore: parsed.data.adaptive.diagnosticScore ?? null,
          diagnosticMasteredConcepts: [],
          diagnosticGapConcepts: parsed.data.adaptive.diagnosticGapConcepts ?? [],
          transferScore: parsed.data.adaptive.transferScore ?? null,
          transferMasteredConcepts: [],
          transferGapConcepts: parsed.data.adaptive.transferGapConcepts ?? [],
          misconceptionsDetected: [],
          misconceptionsCorrected: [],
          misconceptionStates: (parsed.data.adaptive.misconceptionStates ?? []).map((m) => ({
            code: m.code,
            label: m.label,
            linkedRubricId: "rubric-unknown",
            status: m.status,
            detectedAt: new Date().toISOString(),
            repeatCount: 1,
          })),
          hintsUsed: parsed.data.adaptive.hintsUsed ?? 0,
          updatedAt: new Date().toISOString(),
        }
      : null;

    const progressHint: LessonProgressRecord | null = parsed.data.lastQuizResult
      ? {
          lessonId: lesson.id,
          lastTeachBackScore: null,
          evaluationMode: null,
          lastQuizResult: parsed.data.lastQuizResult,
          review: {
            lessonId: lesson.id,
            band: parsed.data.lastQuizResult.allCorrect ? "consolidate" : "relearn",
            step: 0,
            lastScore: Math.round(
              (parsed.data.lastQuizResult.correctCount /
                parsed.data.lastQuizResult.totalQuestions) *
                100
            ),
            lastQuizCorrect: parsed.data.lastQuizResult.allCorrect,
            reviewedAt: new Date().toISOString(),
            dueAt: new Date().toISOString(),
          },
          updatedAt: new Date().toISOString(),
        }
      : null;

    const wantsLive = liveReady && !killSwitch && authorized;

    // Offline deterministic planner costs ₹0 — never block offline students with HTTP 429
    if (!parsed.data.requireLive && !wantsLive) {
      const result = await generateStudyPlanWithCowork({
        lessonId: lesson.id,
        language: parsed.data.language,
        preference: parsed.data.preference,
        adaptive: adaptiveHint,
        progress: progressHint,
        liveEnabledOverride: false,
      });
      return NextResponse.json({ ...result, authorized });
    }

    if (parsed.data.requireLive && !authorized) {
      return NextResponse.json(
        {
          ok: false,
          source: "local_deterministic",
          isLive: false,
          authorized: false,
          error: "Live Sarvam Managed Agents requires demo authorization.",
        },
        { status: 403 }
      );
    }

    const sessionKey = extractSessionKey(request);
    const dedupeKey = `${lesson.id}:${parsed.data.language}:${(parsed.data.preference ?? "").length}`;
    const gate = checkAndAcquireRequestSlot(sessionKey, "managed_agents", dedupeKey);
    if (!gate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          source: "local_deterministic",
          isLive: false,
          authorized,
          error: `Rate limit or duplicate request (${gate.reason}). Please wait a moment.`,
        },
        { status: 429 }
      );
    }

    try {
      const canCallLive = wantsLive && tryConsumeGlobalLiveCall();
      if (parsed.data.requireLive && !canCallLive) {
        return NextResponse.json(
          {
            ok: false,
            source: "local_deterministic",
            isLive: false,
            authorized,
            error: killSwitch
              ? "Emergency kill switch is active."
              : "Live Managed Agents budget exhausted or disabled.",
          },
          { status: killSwitch ? 503 : 429 }
        );
      }

      const result = await generateStudyPlanWithCowork({
        lessonId: lesson.id,
        language: parsed.data.language,
        preference: parsed.data.preference,
        sessionId: parsed.data.sessionId,
        adaptive: adaptiveHint,
        progress: progressHint,
        liveEnabledOverride: canCallLive,
      });
      return NextResponse.json({ ...result, authorized });
    } finally {
      releaseRequestSlot(sessionKey, "managed_agents", dedupeKey);
    }
  } catch {
    return NextResponse.json(
      {
        ok: false,
        source: "local_deterministic",
        isLive: false,
        authorized,
        error: "Malformed JSON request body.",
      },
      { status: 400 }
    );
  }
}
