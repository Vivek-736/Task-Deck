import { db } from "@/db";
import { getSession } from "@/lib/cloudhike-auth";
import { agents } from "@/db/schema";
import { NextRequest, NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { cookies } from "next/headers";

async function getAuthenticatedUser(req: NextRequest) {
  const cookieStore = await cookies();
  const tokenFromCookie = cookieStore.get("taskdeck_token")?.value;
  const authHeader = req.headers.get("authorization");
  const token =
    tokenFromCookie || (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null);

  if (!token) return null;

  try {
    const session = await getSession(token);
    if (!session?.user?.id) return null;
    return session.user;
  } catch {
    return null;
  }
}

// GET /api/agents - Fetch agents for the logged-in user
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userAgents = await db
      .select()
      .from(agents)
      .where(eq(agents.userId, user.id))
      .orderBy(desc(agents.createdAt));

    return NextResponse.json({
      agents: userAgents,
      count: userAgents.length,
    });
  } catch (error: any) {
    console.error("GET /api/agents error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch agents" },
      { status: 500 }
    );
  }
}

// POST /api/agents - Create a new agent
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, model, provider, systemPrompt, avatar, color } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Agent name is required" },
        { status: 400 }
      );
    }

    const agentId = `agent_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const [createdAgent] = await db
      .insert(agents)
      .values({
        id: agentId,
        userId: user.id,
        name: name.trim(),
        model: model || "Kimi",
        provider: provider || "custom",
        systemPrompt: systemPrompt || null,
        avatar: avatar || "robot",
        color: color || "#2563EB",
        status: "idle",
      })
      .returning();

    return NextResponse.json({
      success: true,
      agent: createdAgent,
    });
  } catch (error: any) {
    console.error("POST /api/agents error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create agent" },
      { status: 500 }
    );
  }
}