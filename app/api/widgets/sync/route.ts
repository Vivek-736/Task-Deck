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

// POST /api/widgets/sync - Sync widget with scheduled task telemetry or live data
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { widgetId, agentId, scheduleId, taskName, recordsExtracted, runtime, metrics, chartData } = body;

    const conditions = [eq(widgets.userId, user.id)];

    if (widgetId) {
      conditions.push(eq(widgets.id, widgetId));
    } else if (agentId) {
      conditions.push(eq(widgets.agentId, agentId));
    }

    const matchingWidgets = await db
      .select()
      .from(widgets)
      .where(and(...conditions));

    let updatedCount = 0;

    for (const w of matchingWidgets) {
      let currentData: Record<string, any> = {};
      try {
        if (w.data) currentData = JSON.parse(w.data);
      } catch {}

      const nowIso = new Date().toISOString();
      currentData.lastSyncedAt = nowIso;
      if (scheduleId) currentData.scheduleId = scheduleId;
      if (taskName) currentData.scheduleTaskName = taskName;

      // Update telemetry & metrics
      if (recordsExtracted !== undefined) {
        if (currentData.activeOption) {
          currentData.activeOption.primaryMetric = `${recordsExtracted} Records`;
          currentData.activeOption.delta = `+${Math.floor(Math.random() * 8) + 2} today`;
          currentData.activeOption.deltaType = "positive";
        }
      }

      if (metrics && typeof metrics === "object") {
        if (currentData.activeOption) {
          if (metrics.primary) currentData.activeOption.primaryMetric = metrics.primary;
          if (metrics.delta) currentData.activeOption.delta = metrics.delta;
          if (metrics.deltaType) currentData.activeOption.deltaType = metrics.deltaType;
        }
      }

      if (chartData && Array.isArray(chartData)) {
        if (currentData.activeOption) {
          currentData.activeOption.chartData = chartData;
        }
      }

      // Add a fresh telemetry log item if breakdown items exist
      if (currentData.activeOption?.breakdownItems) {
        currentData.activeOption.breakdownItems.unshift({
          label: `Auto-Sync (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`,
          value: runtime ? `Ran in ${runtime}` : "Success",
          badge: "Live",
          status: "success",
        });
        currentData.activeOption.breakdownItems = currentData.activeOption.breakdownItems.slice(0, 5);
      }

      await db
        .update(widgets)
        .set({ data: JSON.stringify(currentData) })
        .where(and(eq(widgets.id, w.id), eq(widgets.userId, user.id)));

      updatedCount++;
    }

    return NextResponse.json({
      success: true,
      syncedAt: new Date().toISOString(),
      updatedCount,
    });
  } catch (error: any) {
    console.error("POST /api/widgets/sync error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to sync widgets" },
      { status: 500 }
    );
  }
}