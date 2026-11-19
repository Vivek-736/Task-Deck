import { NextRequest, NextResponse } from "next/server";
import { AgentOrchestrator } from "@/lib/ai/orchestrator";
import { getSession } from "@/lib/cloudhike-auth";
import { cookies } from "next/headers";
import { DEFAULT_MODEL_CONFIG } from "@/lib/ai/types";

export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const tokenFromCookie = cookieStore.get("taskdeck_token")?.value;
    const authHeader = req.headers.get("authorization");
    const token =
      tokenFromCookie || (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null);

    let user: { id?: string; name?: string | null; email: string } = {
      email: "user@example.com",
    };

    if (token) {
      try {
        const session = await getSession(token);
        if (session?.user) user = session.user;
      } catch (_) {}
    }

    const body = await req.json();
    const { message, messages = [], agent, modelConfig } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const orchestrator = new AgentOrchestrator();

    const response = await orchestrator.processUserMessage(message, {
      agent: agent || {
        id: "default_agent",
        name: "Autonomous Agent",
        model: "google/gemini-2.5-flash",
      },
      user,
      messages,
      modelConfig: modelConfig || DEFAULT_MODEL_CONFIG,
    });

    return NextResponse.json({
      success: true,
      message: response,
      telemetry: orchestrator.getBrowserSession().getTelemetry(),
    });
  } catch (err: any) {
    console.error("API /api/agent/chat error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process agent message" },
      { status: 500 }
    );
  }
}