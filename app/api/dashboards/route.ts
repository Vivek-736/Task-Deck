import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { dashboards, widgets } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { cookies } from "next/headers";
import { getSession } from "@/lib/cloudhike-auth";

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

// GET /api/dashboards - Fetch dashboards for current user
export async function GET(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userDashboards = await db
      .select()
      .from(dashboards)
      .where(eq(dashboards.userId, user.id))
      .orderBy(desc(dashboards.createdAt));

    return NextResponse.json({
      dashboards: userDashboards,
      count: userDashboards.length,
    });
  } catch (error: any) {
    console.error("GET /api/dashboards error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch dashboards" },
      { status: 500 }
    );
  }
}

// POST /api/dashboards - Create a new dashboard
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, color, icon, template } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { error: "Dashboard name is required" },
        { status: 400 }
      );
    }

    const dashboardId = `dash_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const templateName = template?.toLowerCase() || "blank";

    // 1. Create the dashboard record
    const [createdDashboard] = await db
      .insert(dashboards)
      .values({
        id: dashboardId,
        userId: user.id,
        name: name.trim(),
        color: color || "#2563EB",
        icon: icon || "layout-grid",
        template: templateName,
      })
      .returning();

    // 2. Populate starter widgets based on selected template
    const starterWidgets: Array<{ title: string; type: string; data?: string }> = [];

    if (templateName === "creator") {
      starterWidgets.push(
        { title: "Audience & Views", type: "chart", data: JSON.stringify({ views: 48200, growth: "+18.4%" }) },
        { title: "Recent Uploads", type: "list", data: JSON.stringify(["AI Agents 101", "Next.js 16 Overview", "Automated Workflows"]) },
        { title: "Subscriber Goal (82%)", type: "gauge", data: JSON.stringify({ current: 82000, target: 100000 }) }
      );
    } else if (templateName === "daily") {
      starterWidgets.push(
        { title: "Today's Checklist", type: "checklist", data: JSON.stringify([{ text: "Morning standup", done: true }, { text: "Review agent logs", done: true }, { text: "Ship dashboard flow", done: false }]) },
        { title: "Daily Schedule", type: "schedule", data: JSON.stringify(["10:00 AM - Sprint Sync", "02:00 PM - Design Review", "04:30 PM - Deploy"]) },
        { title: "Focus Time", type: "metric", data: JSON.stringify({ value: "4.5 hrs", status: "On Track" }) }
      );
    } else if (templateName === "business") {
      starterWidgets.push(
        { title: "Monthly Revenue", type: "chart", data: JSON.stringify({ mrr: "$48,290", change: "+12.4%" }) },
        { title: "Quarterly Target (73%)", type: "gauge", data: JSON.stringify({ percentage: 73 }) },
        { title: "Needs A Reply", type: "list", data: JSON.stringify(["Priya · Acme (Contract redlines)", "Daniel · Stripe (Invoice question)"]) }
      );
    } else if (templateName === "developer" || templateName === "devs") {
      starterWidgets.push(
        { title: "CI/CD Pipeline", type: "status", data: JSON.stringify({ status: "Passing", commit: "feat: add create dashboard" }) },
        { title: "API Health & Latency", type: "metric", data: JSON.stringify({ latency: "42ms", uptime: "99.98%" }) },
        { title: "Agent Execution Logs", type: "logs", data: JSON.stringify(["Cron trigger @ 08:00 AM", "HubSpot sync complete", "3 tickets processed"]) }
      );
    }

    if (starterWidgets.length > 0) {
      for (const w of starterWidgets) {
        await db.insert(widgets).values({
          id: `widget_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          userId: user.id,
          dashboardId: createdDashboard.id,
          title: w.title,
          type: w.type,
          data: w.data || null,
        });
      }
    }

    return NextResponse.json({
      success: true,
      dashboard: createdDashboard,
      widgetsCount: starterWidgets.length,
    });
  } catch (error: any) {
    console.error("POST /api/dashboards error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create dashboard" },
      { status: 500 }
    );
  }
}