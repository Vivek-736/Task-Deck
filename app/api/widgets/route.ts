import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { widgets, dashboards } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";
import { WidgetRecord, WidgetDataPayload } from "@/lib/widgets/types";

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

// GET /api/widgets - Fetch widgets by dashboard or agent
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const dashboardId = searchParams.get("dashboardId");
    const agentId = searchParams.get("agentId");

    const conditions = [eq(widgets.userId, user.id)];

    if (dashboardId) {
      conditions.push(eq(widgets.dashboardId, dashboardId));
    }
    if (agentId) {
      conditions.push(eq(widgets.agentId, agentId));
    }

    const rows = await db
      .select()
      .from(widgets)
      .where(and(...conditions))
      .orderBy(desc(widgets.createdAt));

    const enrichedWidgets: WidgetRecord[] = rows.map((row) => {
      let parsedData: WidgetDataPayload | undefined = undefined;
      try {
        if (row.data) parsedData = JSON.parse(row.data);
      } catch {}

      return {
        id: row.id,
        userId: row.userId,
        dashboardId: row.dashboardId,
        agentId: row.agentId,
        title: row.title,
        type: row.type,
        data: row.data,
        createdAt: row.createdAt.toISOString(),
        parsedData,
      };
    });

    return NextResponse.json({
      widgets: enrichedWidgets,
      count: enrichedWidgets.length,
    });
  } catch (error: any) {
    console.error("GET /api/widgets error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch widgets" },
      { status: 500 }
    );
  }
}

// POST /api/widgets - Create a new widget
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    let { id, title, type, data, dashboardId, agentId } = body;

    if (!title) {
      return NextResponse.json({ error: "Widget title is required" }, { status: 400 });
    }

    // If dashboardId not provided, assign to user's first available dashboard
    if (!dashboardId) {
      const [firstDash] = await db
        .select()
        .from(dashboards)
        .where(eq(dashboards.userId, user.id))
        .orderBy(desc(dashboards.createdAt))
        .limit(1);

      if (firstDash) {
        dashboardId = firstDash.id;
      }
    }

    const widgetId = id || `widget_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const dataString = typeof data === "object" ? JSON.stringify(data) : data || null;

    const [createdWidget] = await db
      .insert(widgets)
      .values({
        id: widgetId,
        userId: user.id,
        dashboardId: dashboardId || null,
        agentId: agentId || null,
        title: title.trim(),
        type: type || "metric",
        data: dataString,
      })
      .returning();

    let parsedData: WidgetDataPayload | undefined = undefined;
    try {
      if (createdWidget.data) parsedData = JSON.parse(createdWidget.data);
    } catch {}

    return NextResponse.json({
      success: true,
      widget: {
        ...createdWidget,
        createdAt: createdWidget.createdAt.toISOString(),
        parsedData,
      },
    });
  } catch (error: any) {
    console.error("POST /api/widgets error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create widget" },
      { status: 500 }
    );
  }
}