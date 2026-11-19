import { NextRequest, NextResponse } from "next/server";
import { browserbaseService } from "@/lib/ai/browser/browserbase-service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, url, instruction, maxTurns, userId, agentId } = body;

    if (!action) {
      return NextResponse.json({ error: "Missing required 'action' field" }, { status: 400 });
    }

    const result = await browserbaseService.executeAction({
      action,
      url,
      instruction,
      maxTurns,
      userId: userId || "default_user",
      agentId,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Browserbase API route error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to execute browser action" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const telemetry = browserbaseService.formatTelemetry();
    return NextResponse.json({
      status: "ready",
      service: "Browserbase Cloud Browser",
      telemetry,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}