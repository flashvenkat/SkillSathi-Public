import { NextResponse } from "next/server";
import {
  getSarvamConfigStatus,
  SARVAM_LIMITS,
  SARVAM_MODELS,
} from "@/lib/sarvam/config";
import {
  getDemoAccessCode,
  isKillSwitchActive,
} from "@/lib/sarvam/demo-auth";
import {
  getGlobalLiveBudgetStatus,
  getUsageCounters,
} from "@/lib/sarvam/rate-limit";

export async function GET() {
  const status = getSarvamConfigStatus();
  const killSwitchActive = isKillSwitchActive();
  const demoAuthConfigured = Boolean(getDemoAccessCode());
  const liveBudget = getGlobalLiveBudgetStatus();

  return NextResponse.json({
    ok: true,
    service: "skillsathi-api",
    mode: status.liveReady && !killSwitchActive ? "protected-live" : "demo",
    isLive: false,
    sarvam: {
      keyConfigured: status.keyConfigured,
      liveRequested: status.liveRequested,
      liveReady: status.liveReady && !killSwitchActive,
      killSwitchActive,
      demoAuthConfigured,
      liveVerified: false,
      models: {
        stt: SARVAM_MODELS.stt,
        tts: "sarvam-latest-tts",
        chat: SARVAM_MODELS.chat,
      },
      limits: SARVAM_LIMITS,
      liveBudget,
      usage: getUsageCounters(),
      rateLimitScope:
        "best-effort-in-memory + local-file global cap (use Redis for multi-instance deployments)",
      note: killSwitchActive
        ? "Emergency kill switch is active — all live Sarvam calls are disabled."
        : status.liveReady
          ? "Protected live mode configured; live calls require server-side demo authentication."
          : "Live Sarvam API calls are disabled (demo mode active).",
    },
    timestamp: new Date().toISOString(),
  });
}
