import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { ENV } from "../_core/env";
import { storagePut } from "../storage";
import { getSupabaseClient } from "../supabase";
import { getDb } from "../db";

// Helper to deduct credits
async function deductCreditsForGeneration(
  userId: number,
  generationType: string,
  amount: number,
  description: string,
  metadata?: any
) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

  // Get current balance
  // @ts-ignore
  const balanceResult = await db.$client.query(
    `SELECT balance FROM user_credits WHERE user_id = ?`,
    [userId]
  );

  if (!Array.isArray(balanceResult) || !balanceResult[0] || balanceResult[0].length === 0) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "User credit record not found",
    });
  }

  const currentBalance = parseFloat((balanceResult[0][0] as any).balance || "0");

  if (currentBalance < amount) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Insufficient credits. Required: ${amount}, Available: ${currentBalance}`,
    });
  }

  const newBalance = currentBalance - amount;

  // Update balance and total_used
  // @ts-ignore
  await db.$client.query(
    `UPDATE user_credits SET balance = ?, total_used = total_used + ? WHERE user_id = ?`,
    [newBalance, amount, userId]
  );

  // Record transaction
  // @ts-ignore
  await db.$client.query(
    `INSERT INTO credit_transactions (user_id, amount, type, generation_type, description, balance_after, metadata) 
     VALUES (?, ?, 'generation', ?, ?, ?, ?)`,
    [
      userId,
      -amount,
      generationType,
      description || null,
      newBalance,
      metadata ? JSON.stringify(metadata) : null,
    ]
  );

  return {
    success: true,
    newBalance,
    deducted: amount,
  };
}

// Runway API client
async function callRunwayAPI(endpoint: string, method: string, body?: any) {
  const url = `https://api.runwayml.com/v1${endpoint}`;

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ENV.runwayApiKey}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Runway API error: ${error.message || response.statusText}`);
  }

  return response.json();
}

export const videoRouter = router({
  // Generate video with Runway
  generateVideo: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(20, "Prompt must be at least 20 characters"),
        projectId: z.string().uuid().optional(),
        duration: z.number().min(1).max(60).optional().default(10),
        aspectRatio: z
          .enum(["16:9", "9:16", "1:1", "4:3"])
          .optional()
          .default("16:9"),
        model: z.enum(["gen3", "gen2"]).optional().default("gen3"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        if (!ENV.runwayApiKey) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Runway API key not configured",
          });
        }

        // Deduct credits before generating video
        const creditCost = 100; // Fixed cost for Runway video generation
        await deductCreditsForGeneration(
          ctx.user.id,
          "video_runway",
          creditCost,
          `Runway ${input.model} video generation (${input.duration}s)`,
          {
            model: input.model,
            duration: input.duration,
            aspectRatio: input.aspectRatio,
          }
        );

        // Create video generation task
        const task = await callRunwayAPI("/image_to_video", "POST", {
          model: input.model,
          prompt: input.prompt,
          duration: input.duration,
          aspectRatio: input.aspectRatio,
        });

        // If projectId provided, save job to assets with pending status
        if (input.projectId) {
          const supabase = getSupabaseClient();
          if (!supabase) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

          // Verify project ownership
          const { data: project } = await supabase
            .from("projects")
            .select("id")
            .eq("id", input.projectId)
            .eq("user_id", ctx.user.id)
            .single();

          if (!project) throw new TRPCError({ code: "FORBIDDEN" });

          // Save as pending asset
          const { data: asset } = await supabase
            .from("assets")
            .insert({
              project_id: input.projectId,
              user_id: ctx.user.id,
              name: `Generated Video - ${new Date().toLocaleString()}`,
              type: "video",
              storage_url: "",
              storage_key: `runway-job-${task.id}`,
              mime_type: "video/mp4",
              metadata: {
                jobId: task.id,
                status: "pending",
                prompt: input.prompt,
                model: input.model,
                duration: input.duration,
                aspectRatio: input.aspectRatio,
              } as any,
            } as any)
            .select()
            .single();

          return {
            success: true,
            jobId: task.id,
            status: "pending",
            asset: asset || { id: "temp", name: "Generated Video" },
          };
        }

        return {
          success: true,
          jobId: task.id,
          status: "pending",
          asset: null,
        };
      } catch (error) {
        console.error("Video generation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            error instanceof Error
              ? error.message
              : "Failed to generate video",
        });
      }
    }),

  // Get video generation status
  getVideoStatus: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        projectId: z.string().uuid().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        if (!ENV.runwayApiKey) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Runway API key not configured",
          });
        }

        // Get job status from Runway
        const task = await callRunwayAPI(`/tasks/${input.jobId}`, "GET");

        // If projectId provided and video is ready, update asset
        if (input.projectId && task.status === "SUCCEEDED") {
          const supabase = getSupabaseClient();
          if (!supabase) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

          // Verify project ownership
          const { data: project } = await supabase
            .from("projects")
            .select("id")
            .eq("id", input.projectId)
            .eq("user_id", ctx.user.id)
            .single();

          if (!project) throw new TRPCError({ code: "FORBIDDEN" });

          // Get the generated video URL from Runway
          const videoUrl = task.output?.[0]?.url || "";

          if (videoUrl) {
            // Download and store video
            const response = await fetch(videoUrl);
            const buffer = await response.arrayBuffer();

            const storageKey = `${ctx.user.id}/videos/${Date.now()}-runway.mp4`;
            const { key, url } = await storagePut(
              storageKey,
              Buffer.from(buffer),
              "video/mp4"
            );

            // Update asset with video URL
            await (supabase
              .from("assets")
              // @ts-ignore - Supabase type mismatch
              .update({
                storage_url: url,
                storage_key: key,
                file_size: buffer.byteLength,
                metadata: {
                  jobId: input.jobId,
                  status: "completed",
                  completedAt: new Date().toISOString(),
                } as any,
              } as any) as any)
              .eq("storage_key", `runway-job-${input.jobId}`)
              .eq("user_id", ctx.user.id);
          }
        }

        return {
          jobId: input.jobId,
          status: task.status,
          progress: task.progress || 0,
          output: task.output,
          error: task.error,
        };
      } catch (error) {
        console.error("Get video status error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            error instanceof Error ? error.message : "Failed to get video status",
        });
      }
    }),

  // List video generation jobs
  listVideoJobs: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid().optional(),
        limit: z.number().min(1).max(100).optional().default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        // Get pending and completed video assets
        let query = supabase
          .from("assets")
          .select("*")
          .eq("user_id", ctx.user.id)
          .eq("type", "video")
          .order("created_at", { ascending: false })
          .limit(input.limit);

        if (input.projectId) {
          query = query.eq("project_id", input.projectId);
        }

        const { data: assets } = await query;

        return {
          jobs: (assets || []).map((asset: any) => ({
            id: asset.id,
            jobId: asset.metadata?.jobId,
            name: asset.name,
            status: asset.metadata?.status || "unknown",
            prompt: asset.metadata?.prompt,
            createdAt: asset.created_at,
            storageUrl: asset.storage_url,
          })),
        };
      } catch (error) {
        console.error("List video jobs error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            error instanceof Error ? error.message : "Failed to list video jobs",
        });
      }
    }),

  // Cancel video generation job
  cancelVideoJob: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        projectId: z.string().uuid().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        if (!ENV.runwayApiKey) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Runway API key not configured",
          });
        }

        // Cancel job on Runway
        await callRunwayAPI(`/tasks/${input.jobId}`, "DELETE");

        // Update asset status
        if (input.projectId) {
          const supabase = getSupabaseClient();
          if (!supabase) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

          await (supabase
            .from("assets")
            // @ts-ignore - Supabase type mismatch
            .update({
              metadata: {
                jobId: input.jobId,
                status: "cancelled",
              },
            } as any) as any)
            .eq("storage_key", `runway-job-${input.jobId}`)
            .eq("user_id", ctx.user.id);
        }

        return { success: true };
      } catch (error) {
        console.error("Cancel video job error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            error instanceof Error
              ? error.message
              : "Failed to cancel video job",
        });
      }
    }),
});
