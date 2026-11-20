import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { widgets } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";
import { WidgetDataPayload } from "@/lib/widgets/types";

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

// GET /api/widgets/[id] - Fetch single widget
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

    const [widget] = await db
      .select()
      .from(widgets)
      .where(and(eq(widgets.id, id), eq(widgets.userId, user.id)))
      .limit(1);

    if (!widget) {
      return NextResponse.json({ error: "Widget not found" }, { status: 404 });
    }

    let parsedData: WidgetDataPayload | undefined = undefined;
    try {
      if (widget.data) parsedData = JSON.parse(widget.data);
    } catch {}

    return NextResponse.json({
      widget: {
        ...widget,
        createdAt: widget.createdAt.toISOString(),
        parsedData,
      },
    });
  } catch (error: any) {
    console.error("GET /api/widgets/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch widget" },
      { status: 500 }
    );
  }
}

// PATCH /api/widgets/[id] - Update widget (size, title, data, or config)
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

    const [existing] = await db
      .select()
      .from(widgets)
      .where(and(eq(widgets.id, id), eq(widgets.userId, user.id)))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Widget not found" }, { status: 404 });
    }

    const body = await req.json();
    const { title, type, size, data, patchData } = body;

    const updates: Record<string, any> = {};
    if (title !== undefined) updates.title = title.trim();
    if (type !== undefined) updates.type = type;

    let currentParsed: Record<string, any> = {};
    try {
      if (existing.data) currentParsed = JSON.parse(existing.data);
    } catch {}

    if (size !== undefined) {
      currentParsed.size = size;
    }
    if (patchData && typeof patchData === "object") {
      currentParsed = { ...currentParsed, ...patchData };
    }
    if (data !== undefined) {
      currentParsed = typeof data === "object" ? data : JSON.parse(data);
    }

    updates.data = JSON.stringify(currentParsed);

    const [updatedWidget] = await db
      .update(widgets)
      .set(updates)
      .where(and(eq(widgets.id, id), eq(widgets.userId, user.id)))
      .returning();

    return NextResponse.json({
      success: true,
      widget: {
        ...updatedWidget,
        createdAt: updatedWidget.createdAt.toISOString(),
        parsedData: currentParsed,
      },
    });
  } catch (error: any) {
    console.error("PATCH /api/widgets/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update widget" },
      { status: 500 }
    );
  }
}

// DELETE /api/widgets/[id] - Delete widget
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await db
      .delete(widgets)
      .where(and(eq(widgets.id, id), eq(widgets.userId, user.id)));

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    console.error("DELETE /api/widgets/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete widget" },
      { status: 500 }
    );
  }
}