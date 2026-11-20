import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";
import { db } from "@/db";
import { composioService } from "@/lib/composio/composio-service";

async function resolveUserId(req: NextRequest, bodyUserId?: string): Promise<string> {
  if (bodyUserId && bodyUserId.trim().length > 0) return bodyUserId.trim();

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

  try {
    const firstUser = await db.query.users.findFirst();
    if (firstUser?.id) return firstUser.id;
  } catch {}

  return "default_user";
}

// POST /api/composio/connect - Connect or verify a tool
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { appSlug, accountIdentifier, action, userId: bodyUserId } = body;

    if (!appSlug) {
      return NextResponse.json(
        { success: false, error: "Missing required parameter 'appSlug'" },
        { status: 400 }
      );
    }

    const userId = await resolveUserId(req, bodyUserId);

    if (action === "initiate") {
      const initiateResult = await composioService.initiateConnection(userId, appSlug);
      return NextResponse.json(initiateResult);
    }

    if (action === "check_status") {
      const { connectedAccountId } = body;
      const status = await composioService.checkComposioAccountStatus(connectedAccountId);
      return NextResponse.json({
        success: true,
        status,
        isActive: status === "ACTIVE" || status === "CONNECTED",
      });
    }

    if (action === "verify") {
      const verifyResult = await composioService.verifyConnection(userId, appSlug);
      return NextResponse.json({
        success: true,
        ...verifyResult,
      });
    }

    const result = await composioService.connectTool(userId, appSlug, accountIdentifier);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error in POST /api/composio/connect:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to connect tool" },
      { status: 500 }
    );
  }
}