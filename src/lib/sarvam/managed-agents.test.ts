import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as coworkPlanPost } from "@/app/api/cowork/plan/route";
import { GET as mcpGet, POST as mcpPost } from "@/app/api/mcp/route";
import {
  buildDeterministicManagedPlan,
  clearManagedAgentsCaches,
  computeMentorAgentName,
  generateStudyPlanWithCowork,
  MANAGED_AGENTS_ORIGIN_HEADER,
  validateManagedAgentPlanOutput,
} from "@/lib/sarvam/managed-agents";

function sampleValidOutput(lessonId = "linux-permissions-01") {
  return {
    lessonId,
    milestone: "Close rwx bit-weight gap in 15 min/day with Telugu takeaways.",
    languageNote: "Explain concepts in Telugu; keep chmod commands in ASCII.",
    appliedPreference: "Only 15 minutes daily in Telugu",
    days: [1, 2, 3, 4, 5, 6, 7].map((day) => ({
      day,
      title: `Day ${day} Focus`,
      focusConcept: "Octal bit weights",
      activity: `Complete a focused 15-minute review exercise for day ${day}.`,
      practiceLabTask: "Toggle 600 vs 640 inside the Linux Lab.",
      goal: "Recall r=4, w=2, x=1 without hints.",
      minutes: 15,
      checkType: day === 3 ? "teach_back" : day === 5 ? "quiz" : day === 6 ? "transfer" : "lab",
    })),
  };
}

describe("Sarvam Managed Agents (Cowork) programmatic integration", () => {
  beforeEach(() => {
    clearManagedAgentsCaches();
    vi.unstubAllEnvs();
    vi.stubEnv("SARVAM_LIVE_ENABLED", "false");
    vi.stubEnv("SARVAM_API_KEY", "");
    vi.stubEnv("SARVAM_COWORK_AGENT_ID", "");
  });

  it("uses deterministic local fallback with explicit non-live attribution when offline", async () => {
    const res = await generateStudyPlanWithCowork({
      lessonId: "linux-permissions-01",
      language: "te",
      preference: "Only 15 minutes daily, explain today's topic in Telugu",
    });

    expect(res.ok).toBe(true);
    expect(res.source).toBe("local_deterministic");
    expect(res.isLive).toBe(false);
    expect(res.dailyMinutesCap).toBe(15);
    expect(res.plan.days).toHaveLength(7);
    expect(res.plan.days[0]?.minutes).toBe(15);
    expect(res.languageNote).toContain("Telugu");
  });

  it("adapts deterministic plan for extra practice on weak concepts", () => {
    const res = buildDeterministicManagedPlan({
      lessonId: "python-validation-01",
      language: "en",
      preference: "More practice with my weak concept",
      adaptive: {
        lessonId: "python-validation-01",
        diagnosticScore: 33,
        diagnosticMasteredConcepts: [],
        diagnosticGapConcepts: ["py_safe_parse"],
        transferScore: null,
        transferMasteredConcepts: [],
        transferGapConcepts: [],
        misconceptionsDetected: [],
        misconceptionsCorrected: [],
        hintsUsed: 2,
        updatedAt: new Date().toISOString(),
      },
    });
    expect(res.plan.days[1]?.checkType).toBe("lab");
    expect(res.plan.days[1]?.activity.toLowerCase()).toContain("weak-concept drill");
  });

  it("configures Managed Agents with safe 60k token budget so schema retries never hit the 8k cutoff", async () => {
    const { SKILL_SATHI_MENTOR_SPEC } = await import("@/lib/sarvam/managed-agents");
    expect(SKILL_SATHI_MENTOR_SPEC.settings.limits.max_tokens_per_turn).toBe(60000);
    expect(SKILL_SATHI_MENTOR_SPEC.settings.limits.max_turns).toBe(3);
    expect(SKILL_SATHI_MENTOR_SPEC.settings.builtin_tools.web_search).toBe(false);
    expect(SKILL_SATHI_MENTOR_SPEC.settings.builtin_tools.sandbox).toBe(false);
  });

  it("validates Managed Agents output strictly and rejects lessonId drift or broken day order", () => {
    expect(
      validateManagedAgentPlanOutput(sampleValidOutput("linux-permissions-01"), "linux-permissions-01").valid
    ).toBe(true);
    expect(
      validateManagedAgentPlanOutput(sampleValidOutput("python-validation-01"), "linux-permissions-01").valid
    ).toBe(false);

    const badDays = sampleValidOutput();
    badDays.days[0]!.day = 2;
    expect(validateManagedAgentPlanOutput(badDays, "linux-permissions-01").valid).toBe(false);
  });

  it("sends official Bearer + X-Panja-Origin headers, avoids duplicate agent creation, and caches results", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key-never-real");
    const calls: Array<{ url: string; method: string; headers: Headers }> = [];
    const agentName = computeMentorAgentName();
    const valid = sampleValidOutput();

    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const headers = new Headers(init?.headers);
      calls.push({ url, method, headers });

      if (url.endsWith("/v2/agents?limit=100")) {
        return new Response(
          JSON.stringify({ data: [{ id: "ag_existing", name: agentName, liveVersion: 1 }] }),
          { status: 200 }
        );
      }
      if (url.endsWith("/v1/conversations") && method === "POST") {
        return new Response(JSON.stringify({ id: "sess_1" }), { status: 200 });
      }
      if (url.endsWith("/v1/responses") && method === "POST") {
        return new Response(JSON.stringify({ responseId: "resp_1" }), { status: 202 });
      }
      if (url.endsWith("/v1/conversations/sess_1/responses/resp_1/status")) {
        return new Response(JSON.stringify({ status: "completed" }), { status: 200 });
      }
      if (url.endsWith("/v1/conversations/sess_1/responses/resp_1")) {
        return new Response(JSON.stringify({ structured_output: valid }), { status: 200 });
      }
      return new Response("{}", { status: 404 });
    };

    const first = await generateStudyPlanWithCowork({
      lessonId: "linux-permissions-01",
      language: "te",
      preference: "Only 15 minutes daily",
      liveEnabledOverride: true,
      fetchImpl: mockFetch,
    });

    expect(first.source).toBe("managed_agents_live");
    expect(first.isLive).toBe(true);
    expect(first.agentId).toBe("ag_existing");
    expect(first.sessionId).toBe("sess_1");
    expect(calls.some((c) => c.url.endsWith("/v2/agents") && c.method === "POST")).toBe(false);
    for (const c of calls) {
      expect(c.headers.get("Authorization")).toBe("Bearer test-key-never-real");
      expect(c.headers.get("X-Panja-Origin")).toBe(MANAGED_AGENTS_ORIGIN_HEADER);
      expect(c.headers.get("api-subscription-key")).toBeNull();
    }

    // Second identical request hits in-memory cache with 0 extra HTTP calls!
    const callCountAfterFirst = calls.length;
    const second = await generateStudyPlanWithCowork({
      lessonId: "linux-permissions-01",
      language: "te",
      preference: "Only 15 minutes daily",
      liveEnabledOverride: true,
      fetchImpl: mockFetch,
    });
    expect(second.source).toBe("managed_agents_cached");
    expect(second.isLive).toBe(false);
    expect(calls.length).toBe(callCountAfterFirst);
  });

  it("falls back honestly when Managed Agents returns malformed output", async () => {
    vi.stubEnv("SARVAM_API_KEY", "test-key-never-real");
    vi.stubEnv("SARVAM_COWORK_AGENT_ID", "ag_pinned");

    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/v1/conversations")) {
        return new Response(JSON.stringify({ id: "sess_bad" }), { status: 200 });
      }
      if (url.endsWith("/v1/responses")) {
        return new Response(JSON.stringify({ responseId: "resp_bad" }), { status: 202 });
      }
      if (url.endsWith("/status")) {
        return new Response(JSON.stringify({ status: "completed" }), { status: 200 });
      }
      return new Response(JSON.stringify({ structured_output: { broken: true } }), { status: 200 });
    };

    const res = await generateStudyPlanWithCowork({
      lessonId: "linux-permissions-01",
      language: "en",
      liveEnabledOverride: true,
      fetchImpl: mockFetch,
    });
    expect(res.source).toBe("local_deterministic");
    expect(res.isLive).toBe(false);
    expect(res.notice).toContain("schema_mismatch");
  });

  it("gates /api/cowork/plan requireLive behind demo authorization and rejects unknown lessons", async () => {
    const unauthorized = await coworkPlanPost(
      new Request("http://localhost/api/cowork/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "linux-permissions-01", requireLive: true }),
      })
    );
    expect(unauthorized.status).toBe(403);

    const unknown = await coworkPlanPost(
      new Request("http://localhost/api/cowork/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: "unknown-lesson" }),
      })
    );
    expect(unknown.status).toBe(404);

    const offlineOk = await coworkPlanPost(
      new Request("http://localhost/api/cowork/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: "linux-permissions-01",
          language: "te",
          preference: "Only 15 minutes daily",
        }),
      })
    );
    expect(offlineOk.status).toBe(200);
    const body = (await offlineOk.json()) as { source: string; isLive: boolean; dailyMinutesCap: number };
    expect(body.source).toBe("local_deterministic");
    expect(body.isLive).toBe(false);
    expect(body.dailyMinutesCap).toBe(15);
  });

  it("exposes 3 read-only zero-PII MCP tools via /api/mcp", async () => {
    const infoRes = await mcpGet();
    const info = (await infoRes.json()) as { tools: Array<{ name: string }> };
    expect(info.tools.map((t) => t.name)).toEqual([
      "list_skills",
      "get_lesson_summary",
      "build_study_plan",
    ]);

    const listRes = await mcpPost(
      new Request("http://localhost/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      })
    );
    const listData = (await listRes.json()) as { result: { tools: Array<{ annotations: { readOnlyHint: boolean } }> } };
    expect(listData.result.tools.every((t) => t.annotations.readOnlyHint)).toBe(true);

    const planRes = await mcpPost(
      new Request("http://localhost/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 2,
          method: "tools/call",
          params: {
            name: "build_study_plan",
            arguments: {
              lessonId: "linux-permissions-01",
              language: "te",
              preference: "Only 15 minutes daily",
            },
          },
        }),
      })
    );
    const planData = (await planRes.json()) as {
      result: { structuredContent: { source: string; days: unknown[] } };
    };
    expect(planData.result.structuredContent.source).toBe("local_deterministic");
    expect(planData.result.structuredContent.days).toHaveLength(7);
  });
});
