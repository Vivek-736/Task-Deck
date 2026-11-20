import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages, agents, users } from "@/db/schema";
import { eq, and, desc, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";
import { MessageRole } from "@/lib/ai/types";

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

// GET /api/agents/[id]/messages - Fetch chat history with pagination
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify agent belongs to user
    const [agent] = await db
      .select()
      .from(agents)
      .where(and(eq(agents.id, id), eq(agents.userId, user.id)))
      .limit(1);

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "10", 10), 1), 50);
    const before = searchParams.get("before");
    const offsetParam = searchParams.get("offset");

    const conditions = [
      eq(messages.agentId, id),
      eq(messages.userId, user.id),
    ];

    if (before) {
      const beforeDate = new Date(before);
      if (!isNaN(beforeDate.getTime())) {
        conditions.push(lt(messages.createdAt, beforeDate));
      }
    }

    const query = db
      .select()
      .from(messages)
      .where(and(...conditions))
      .orderBy(desc(messages.createdAt))
      .limit(limit + 1);

    if (offsetParam && !before) {
      const parsedOffset = parseInt(offsetParam, 10);
      if (!isNaN(parsedOffset) && parsedOffset > 0) {
        query.offset(parsedOffset);
      }
    }

    const rows = await query;
    const hasMore = rows.length > limit;
    const sliced = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor =
      sliced.length > 0 ? sliced[sliced.length - 1].createdAt.toISOString() : null;

    // Reverse to display chronologically in chat stream (oldest -> newest)
    const chronological = [...sliced].reverse().map((row) => {
      let toolCalls = undefined;
      let toolResults = undefined;
      let confirmationRequest = undefined;
      let toolConnectionRequest = undefined;
      let toolActionResult = undefined;
      let meta = undefined;

      try {
        if (row.toolCalls) toolCalls = JSON.parse(row.toolCalls);
      } catch {}
      try {
        if (row.toolResults) toolResults = JSON.parse(row.toolResults);
      } catch {}
      try {
        if (row.confirmationRequest)
          confirmationRequest = JSON.parse(row.confirmationRequest);
      } catch {}
      try {
        if (row.toolConnectionRequest)
          toolConnectionRequest = JSON.parse(row.toolConnectionRequest);
      } catch {}
      try {
        if (row.toolActionResult)
          toolActionResult = JSON.parse(row.toolActionResult);
      } catch {}
      let widgetRecommendation = undefined;
      let widgetDesignSelection = undefined;
      let widgetCreatedNotice = undefined;

      try {
        if (row.meta) {
          meta = JSON.parse(row.meta);
          if (meta.widgetRecommendation) widgetRecommendation = meta.widgetRecommendation;
          if (meta.widgetDesignSelection) widgetDesignSelection = meta.widgetDesignSelection;
          if (meta.widgetCreatedNotice) widgetCreatedNotice = meta.widgetCreatedNotice;
        }
      } catch {}

      return {
        id: row.id,
        role: row.role as MessageRole,
        content: row.content,
        timestamp: row.createdAt
          ? new Date(row.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : undefined,
        createdAt: row.createdAt.toISOString(),
        toolCalls,
        toolResults,
        confirmationRequest,
        toolConnectionRequest,
        toolActionResult,
        widgetRecommendation,
        widgetDesignSelection,
        widgetCreatedNotice,
        meta,
      };
    });

    return NextResponse.json({
      messages: chronological,
      hasMore,
      nextCursor,
      count: chronological.length,
    });
  } catch (error: any) {
    console.error("GET /api/agents/[id]/messages error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

// POST /api/agents/[id]/messages - Persist a new chat message
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      id: messageIdInput,
      role,
      content,
      toolCalls,
      toolResults,
      confirmationRequest,
      toolConnectionRequest,
      toolActionResult,
      widgetRecommendation,
      widgetDesignSelection,
      widgetCreatedNotice,
      meta,
      createdAt,
    } = body;

    if (!role || typeof content !== "string") {
      return NextResponse.json(
        { error: "role and content are required" },
        { status: 400 }
      );
    }

    // Ensure user row exists in users table to guarantee FK integrity
    await db
      .insert(users)
      .values({
        id: user.id,
        email: user.email,
        name: user.name || "User",
        image: user.image || null,
      })
      .onConflictDoNothing();

    const messageId =
      messageIdInput ||
      `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    const mergedMeta = {
      ...(meta || {}),
      ...(widgetRecommendation ? { widgetRecommendation } : {}),
      ...(widgetDesignSelection ? { widgetDesignSelection } : {}),
      ...(widgetCreatedNotice ? { widgetCreatedNotice } : {}),
    };

    const [createdMessage] = await db
      .insert(messages)
      .values({
        id: messageId,
        userId: user.id,
        agentId: id,
        role,
        content: content || "",
        toolCalls: toolCalls ? JSON.stringify(toolCalls) : null,
        toolResults: toolResults ? JSON.stringify(toolResults) : null,
        confirmationRequest: confirmationRequest
          ? JSON.stringify(confirmationRequest)
          : null,
        toolConnectionRequest: toolConnectionRequest
          ? JSON.stringify(toolConnectionRequest)
          : null,
        toolActionResult: toolActionResult
          ? JSON.stringify(toolActionResult)
          : null,
        meta: Object.keys(mergedMeta).length > 0 ? JSON.stringify(mergedMeta) : null,
        createdAt: createdAt ? new Date(createdAt) : new Date(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: createdMessage,
    });
  } catch (error: any) {
    console.error("POST /api/agents/[id]/messages error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to persist message" },
      { status: 500 }
    );
  }
}

// PATCH /api/agents/[id]/messages - Update interactive message state (confirmation or tool connection)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      messageId,
      confirmationRequest,
      toolConnectionRequest,
      toolActionResult,
      widgetRecommendation,
      widgetDesignSelection,
      widgetCreatedNotice,
      content,
      meta,
    } = body;

    if (!messageId) {
      return NextResponse.json(
        { error: "messageId is required" },
        { status: 400 }
      );
    }

    const updates: Record<string, any> = {};
    if (confirmationRequest !== undefined) {
      updates.confirmationRequest = confirmationRequest
        ? JSON.stringify(confirmationRequest)
        : null;
    }
    if (toolConnectionRequest !== undefined) {
      updates.toolConnectionRequest = toolConnectionRequest
        ? JSON.stringify(toolConnectionRequest)
        : null;
    }
    if (toolActionResult !== undefined) {
      updates.toolActionResult = toolActionResult
        ? JSON.stringify(toolActionResult)
        : null;
    }
    if (content !== undefined) {
      updates.content = content;
    }

    if (
      widgetRecommendation !== undefined ||
      widgetDesignSelection !== undefined ||
      widgetCreatedNotice !== undefined ||
      meta !== undefined
    ) {
      // Fetch existing meta to merge
      const [existing] = await db
        .select({ meta: messages.meta })
        .from(messages)
        .where(
          and(
            eq(messages.id, messageId),
            eq(messages.agentId, id),
            eq(messages.userId, user.id)
          )
        )
        .limit(1);

      let currentMeta: Record<string, any> = {};
      try {
        if (existing?.meta) currentMeta = JSON.parse(existing.meta);
      } catch {}

      if (meta) currentMeta = { ...currentMeta, ...meta };
      if (widgetRecommendation !== undefined) {
        currentMeta.widgetRecommendation =
          typeof widgetRecommendation === "object" && widgetRecommendation !== null
            ? { ...(currentMeta.widgetRecommendation || {}), ...widgetRecommendation }
            : widgetRecommendation;
      }
      if (widgetDesignSelection !== undefined) {
        currentMeta.widgetDesignSelection =
          typeof widgetDesignSelection === "object" && widgetDesignSelection !== null
            ? { ...(currentMeta.widgetDesignSelection || {}), ...widgetDesignSelection }
            : widgetDesignSelection;
      }
      if (widgetCreatedNotice !== undefined) currentMeta.widgetCreatedNotice = widgetCreatedNotice;

      updates.meta = JSON.stringify(currentMeta);
    }

    if (Object.keys(updates).length > 0) {
      await db
        .update(messages)
        .set(updates)
        .where(
          and(
            eq(messages.id, messageId),
            eq(messages.agentId, id),
            eq(messages.userId, user.id)
          )
        );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("PATCH /api/agents/[id]/messages error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update message" },
      { status: 500 }
    );
  }
}