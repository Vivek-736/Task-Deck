import { NextRequest, NextResponse } from "next/server";
import { cloudHikeJobRunner } from "@/lib/ai/jobs/cloudhike-jobs";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "default_user";
    const agentId = searchParams.get("agentId") || undefined;

    const jobs = await cloudHikeJobRunner.listRecentJobs(userId, agentId);
    return NextResponse.json({ jobs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { taskName, actionRequest, userId, agentId } = body;

    const job = await cloudHikeJobRunner.dispatchJob({
      taskName: taskName || "Browserbase Background Task",
      actionRequest,
      userId: userId || "default_user",
      agentId,
    });

    return NextResponse.json({ job });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}