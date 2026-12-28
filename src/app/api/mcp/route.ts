import { NextResponse } from "next/server";
import { LANGUAGE_REGISTRY, type PlatformLanguage } from "@/lib/languages";
import { getLessonById, LESSONS } from "@/lib/lessons";
import { buildDeterministicManagedPlan } from "@/lib/sarvam/managed-agents";

/**
 * Read-only Streamable HTTP MCP Connector for Sarvam Cowork.
 * Exposes zero-PII, zero-execution educational tools only.
 */

const SERVER = { name: "skillsathi-cowork-connector", version: "8.0.0" };
const SUPPORTED_PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const DEFAULT_PROTOCOL = "2025-06-18";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, MCP-Protocol-Version",
  "Access-Control-Max-Age": "86400",
};

const READ_ONLY = { readOnlyHint: true, openWorldHint: false };

const SKILLSATHI_MCP_TOOLS = [
  {
    name: "list_skills",
    title: "List SkillSathi built-in lessons",
    description:
      "Returns the built-in verified technical skills (Linux permissions, Python input validation, Phishing URL recognition) and supported languages.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_lesson_summary",
    title: "Get lesson summary & rubric",
    description:
      "Returns the title, summary, key objectives, and 3 rubric titles for a SkillSathi lesson ID.",
    inputSchema: {
      type: "object",
      properties: {
        lessonId: {
          type: "string",
          description: "Lesson ID (linux-permissions-01, python-validation-01, or phishing-urls-01).",
        },
        language: {
          type: "string",
          description: "Optional language code (en, hi, te). Defaults to en.",
        },
      },
      required: ["lessonId"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "build_study_plan",
    title: "Build anonymized 7-day study plan",
    description:
      "Builds a deterministic, zero-PII 7-day revision plan for a SkillSathi lesson with optional daily time cap or language preference.",
    inputSchema: {
      type: "object",
      properties: {
        lessonId: { type: "string", description: "Built-in SkillSathi lesson ID." },
        language: { type: "string", description: "Optional platform language code (en, hi, te, ta, etc.)." },
        preference: {
          type: "string",
          description: 'Optional learner preference (e.g., "Only 15 minutes daily" or "Explain today\'s topic in Telugu").',
        },
      },
      required: ["lessonId"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
] as const;

type RpcId = string | number | null;
type RpcResponse = {
  jsonrpc: "2.0";
  id: RpcId;
  result?: unknown;
  error?: { code: number; message: string };
};

function ok(id: RpcId, result: unknown): RpcResponse {
  return { jsonrpc: "2.0", id, result };
}

function fail(id: RpcId, code: number, message: string): RpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function headers(protocol: string): Record<string, string> {
  return {
    ...CORS,
    "Cache-Control": "no-store",
    "MCP-Protocol-Version": protocol,
  };
}

export async function GET() {
  return NextResponse.json(
    {
      ...SERVER,
      title: "SkillSathi Learning Coach",
      description:
        "Read-only, zero-PII curriculum and 7-day adaptive study-plan tools for Sarvam Cowork.",
      protocol: "mcp",
      transport: "streamable-http",
      protocolVersions: SUPPORTED_PROTOCOLS,
      auth: "none",
      tools: SKILLSATHI_MCP_TOOLS.map(({ name, description }) => ({ name, description })),
    },
    { headers: { ...CORS, "Cache-Control": "no-store" } }
  );
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function DELETE() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

function handleCallTool(id: RpcId, params: Record<string, unknown> | undefined): RpcResponse {
  const name = typeof params?.name === "string" ? params.name : "";
  const args =
    params?.arguments && typeof params.arguments === "object" && !Array.isArray(params.arguments)
      ? (params.arguments as Record<string, unknown>)
      : {};

  if (name === "list_skills") {
    const payload = {
      lessons: LESSONS.map((l) => ({
        id: l.id,
        topic: l.topic,
        title: l.title.en,
        estimatedMinutes: l.estimatedMinutes,
      })),
      languages: LANGUAGE_REGISTRY.map((l) => l.code),
    };
    return ok(id, {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    });
  }

  if (name === "get_lesson_summary") {
    const lessonId = typeof args.lessonId === "string" ? args.lessonId.trim() : "";
    const lesson = getLessonById(lessonId);
    if (!lesson) {
      return ok(id, {
        content: [{ type: "text", text: `Unknown lessonId "${lessonId}". Use list_skills first.` }],
        isError: true,
      });
    }
    const lang = args.language === "hi" || args.language === "te" ? args.language : "en";
    const payload = {
      id: lesson.id,
      topic: lesson.topic,
      title: lesson.title[lang],
      summary: lesson.summary[lang],
      estimatedMinutes: lesson.estimatedMinutes,
      rubricTitles: lesson.rubric.map((r) => r.title[lang]),
    };
    return ok(id, {
      content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
      structuredContent: payload,
    });
  }

  if (name === "build_study_plan") {
    const lessonId = typeof args.lessonId === "string" ? args.lessonId.trim() : "";
    const lesson = getLessonById(lessonId);
    if (!lesson) {
      return ok(id, {
        content: [{ type: "text", text: `Unknown lessonId "${lessonId}". Use list_skills first.` }],
        isError: true,
      });
    }
    const rawLang = typeof args.language === "string" ? args.language : "en";
    const validLang = (
      LANGUAGE_REGISTRY.some((l) => l.code === rawLang) ? rawLang : "en"
    ) as PlatformLanguage;
    const preference = typeof args.preference === "string" ? args.preference.slice(0, 180) : undefined;
    const result = buildDeterministicManagedPlan({
      lessonId: lesson.id,
      language: validLang,
      preference,
    });
    return ok(id, {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              source: result.source,
              lessonId: result.plan.lessonId,
              appliedPreference: result.appliedPreference,
              languageNote: result.languageNote,
              milestone: result.plan.milestone,
              days: result.plan.days,
            },
            null,
            2
          ),
        },
      ],
      structuredContent: {
        source: result.source,
        lessonId: result.plan.lessonId,
        days: result.plan.days,
      },
    });
  }

  return fail(id, -32602, `Unknown tool: ${name || "(none)"}`);
}

export async function POST(request: Request) {
  const askedProto = request.headers.get("mcp-protocol-version") ?? "";
  const protocol = SUPPORTED_PROTOCOLS.includes(askedProto)
    ? askedProto
    : DEFAULT_PROTOCOL;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(fail(null, -32700, "Parse error"), {
      status: 400,
      headers: headers(protocol),
    });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(fail(null, -32600, "Invalid Request"), {
      status: 400,
      headers: headers(protocol),
    });
  }

  const { id, method, params } = body as {
    id?: unknown;
    method?: unknown;
    params?: Record<string, unknown>;
  };
  const rid: RpcId = typeof id === "string" || typeof id === "number" ? id : null;
  if (typeof method !== "string") {
    return NextResponse.json(fail(rid, -32600, "Invalid Request"), {
      status: 400,
      headers: headers(protocol),
    });
  }

  if (id === undefined || method.startsWith("notifications/")) {
    return new NextResponse(null, { status: 202, headers: headers(protocol) });
  }

  let rpc: RpcResponse;
  switch (method) {
    case "initialize": {
      const reqProto = typeof params?.protocolVersion === "string" ? params.protocolVersion : "";
      const chosen = SUPPORTED_PROTOCOLS.includes(reqProto) ? reqProto : DEFAULT_PROTOCOL;
      rpc = ok(rid, {
        protocolVersion: chosen,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { ...SERVER, title: "SkillSathi Learning Coach" },
        instructions:
          "Read-only SkillSathi tools: call list_skills, get_lesson_summary, or build_study_plan to help learners plan technical skill mastery.",
      });
      return NextResponse.json(rpc, { headers: headers(chosen) });
    }
    case "ping":
      rpc = ok(rid, {});
      break;
    case "tools/list":
      rpc = ok(rid, { tools: SKILLSATHI_MCP_TOOLS });
      break;
    case "tools/call":
      rpc = handleCallTool(rid, params);
      break;
    case "resources/list":
      rpc = ok(rid, { resources: [] });
      break;
    case "prompts/list":
      rpc = ok(rid, { prompts: [] });
      break;
    default:
      rpc = fail(rid, -32601, `Method not found: ${method}`);
  }

  return NextResponse.json(rpc, { headers: headers(protocol) });
}
