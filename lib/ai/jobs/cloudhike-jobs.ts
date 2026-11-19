/**
 * CloudHike Background Job Runner for Long-Running Tasks
 * Manages asynchronous execution for heavy browser crawls, deep extraction, and multi-turn workflows.
 */

import { db } from "@/db";
import { taskRuns, TaskRun } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { browserbaseService, BrowserActionRequest } from "../browser/browserbase-service";

export interface CreateJobParams {
  userId: string;
  agentId?: string;
  taskName: string;
  actionRequest: BrowserActionRequest;
}

export class CloudHikeJobRunner {
  /**
   * Dispatches a long-running browser automation job.
   * Runs in the background and updates the database with results.
   */
  async dispatchJob(params: CreateJobParams): Promise<TaskRun> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const startTime = Date.now();

    // 1. Record pending job in database
    const [job] = await db
      .insert(taskRuns)
      .values({
        id: jobId,
        userId: params.userId,
        agentId: params.agentId || null,
        taskName: params.taskName,
        status: "running",
        targetUrl: params.actionRequest.url || null,
      })
      .returning();

    // 2. Fire and execute in background without blocking caller
    (async () => {
      try {
        const result = await browserbaseService.executeAction(params.actionRequest);
        const duration = ((Date.now() - startTime) / 1000).toFixed(1);

        await db
          .update(taskRuns)
          .set({
            status: result.success ? "completed" : "failed",
            result: JSON.stringify(result.output || {}),
            error: result.error || null,
            durationSeconds: `${duration}s`,
            updatedAt: new Date(),
          })
          .where(eq(taskRuns.id, jobId));
      } catch (err: any) {
        await db
          .update(taskRuns)
          .set({
            status: "failed",
            error: err.message,
            updatedAt: new Date(),
          })
          .where(eq(taskRuns.id, jobId));
      }
    })();

    return job;
  }

  /**
   * Fetches status of a specific background job.
   */
  async getJobStatus(jobId: string): Promise<TaskRun | null> {
    const [job] = await db.select().from(taskRuns).where(eq(taskRuns.id, jobId)).limit(1);
    return job || null;
  }

  /**
   * Lists recent completed or running jobs for an agent or user.
   */
  async listRecentJobs(userId: string, agentId?: string, limit = 10): Promise<TaskRun[]> {
    if (agentId) {
      return await db
        .select()
        .from(taskRuns)
        .where(eq(taskRuns.agentId, agentId))
        .orderBy(desc(taskRuns.createdAt))
        .limit(limit);
    }

    return await db
      .select()
      .from(taskRuns)
      .where(eq(taskRuns.userId, userId))
      .orderBy(desc(taskRuns.createdAt))
      .limit(limit);
  }
}

export const cloudHikeJobRunner = new CloudHikeJobRunner();
