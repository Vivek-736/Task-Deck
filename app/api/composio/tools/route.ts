import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";
import { db } from "@/db";
import { composioService } from "@/lib/composio/composio-service";

async function resolveUserId(req: NextRequest): Promise<string> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("taskdeck_token")?.value;
    if (token) {
      const session = await getSession(token);
      if (session?.user?.id) return session.user.id;
    }
  } catch {}

  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const session = await getSession(authHeader.slice(7));
      if (session?.user?.id) return session.user.id;
    } catch {}
  }

  const url = new URL(req.url);
  const qUserId = url.searchParams.get("userId");
  if (qUserId) return qUserId;

  try {
    const firstUser = await db.query.users.findFirst();
    if (firstUser?.id) return firstUser.id;
  } catch {}

  return "default_user";
}

// GET /api/composio/tools - Returns all top 20 tools with connection status
export async function GET(req: NextRequest) {
  try {
    const userId = await resolveUserId(req);
    const tools = await composioService.getToolsWithStatus(userId);
    const connectedCount = tools.filter((t) => t.isConnected).length;

    return NextResponse.json({
      success: true,
      userId,
      totalTools: tools.length,
      connectedCount,
      tools,
    });
  } catch (error: any) {
    console.error("Error in GET /api/composio/tools:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load tools" },
      { status: 500 }
    );
  }
}