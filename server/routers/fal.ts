import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { ENV } from "../_core/env";
import { storagePut } from "../storage";
import { getSupabaseClient } from "../supabase";
import { getDb } from "../db";

const FAL_API_URL = "https://api.fal.ai/v1";

async function callFalAPI(endpoint: string, method: string = "GET", body?: unknown) {
  const url = `${FAL_API_URL}${endpoint}`;
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Key ${ENV.falApiKey}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Fal.ai API error: ${error}`,
    });
  }

  return response.json();
}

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

export const falRouter = router({
  // Image Generation with Fal.ai
  generateImage: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        prompt: z.string().min(1),
        model: z.enum(["flux-pro", "flux-realism", "stable-diffusion-xl"]),
        width: z.number().int().min(256).max(2048).default(1024),
        height: z.number().int().min(256).max(2048).default(1024),
        numImages: z.number().int().min(1).max(4).default(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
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

        // Determine generation type and cost based on model
        const generationTypeMap: Record<string, string> = {
          "flux-pro": "image_fal_flux",
          "flux-realism": "image_fal_flux",
          "stable-diffusion-xl": "image_fal_sdxl",
        };
        const generationType = generationTypeMap[input.model];
        
        // Cost per image (in credits)
        const costPerImage = input.model === "flux-pro" || input.model === "flux-realism" ? 20 : 15;
        const totalCost = costPerImage * input.numImages;

        // Deduct credits
        await deductCreditsForGeneration(
          ctx.user.id,
          generationType,
          totalCost,
          `${input.model} image generation (${input.numImages} images)`,
          {
            model: input.model,
            width: input.width,
            height: input.height,
            numImages: input.numImages,
          }
        );

        // Call Fal.ai image generation API
        const modelMap: Record<string, string> = {
          "flux-pro": "fal-ai/flux-pro",
          "flux-realism": "fal-ai/flux-realism",
          "stable-diffusion-xl": "fal-ai/stable-diffusion-xl",
        };

        const result = await callFalAPI(`/models/${modelMap[input.model]}/requests`, "POST", {
          prompt: input.prompt,
          image_size: {
            width: input.width,
            height: input.height,
          },
          num_images: input.numImages,
        });

        const images = result.images || [];
        const savedAssets: any[] = [];

        // Save each generated image
        for (let i = 0; i < images.length; i++) {
          const imageUrl = images[i].url;
          const imageResponse = await fetch(imageUrl);
          const buffer = await imageResponse.arrayBuffer();

          const storageKey = `fal-image-${ctx.user.id}-${Date.now()}-${i}`;
          const { key, url } = await storagePut(storageKey, Buffer.from(buffer), "image/jpeg");

          // Save to Supabase
          const { data: asset } = await supabase
            .from("assets")
            .insert({
              project_id: input.projectId,
              user_id: ctx.user.id,
              name: `Generated Image - ${input.model} - ${new Date().toLocaleString()}`,
              type: "image",
              storage_url: url,
              storage_key: key,
              mime_type: "image/jpeg",
              width: input.width,
              height: input.height,
              metadata: {
                model: input.model,
                prompt: input.prompt,
                generatedAt: new Date().toISOString(),
              } as any,
            } as any)
            .select()
            .single();

          if (asset) savedAssets.push(asset);
        }

        return {
          success: true,
          assetsCount: savedAssets.length,
          assets: savedAssets as any[],
        };
      } catch (error) {
        console.error("Image generation error:", error);
        throw error instanceof TRPCError
          ? error
          : new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to generate image",
            });
      }
    }),

  // Video Generation with Fal.ai
  generateVideo: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        prompt: z.string().min(1),
        model: z.enum(["mochi-1", "ltx-video"]).default("ltx-video"),
        duration: z.number().int().min(1).max(16).default(4),
        width: z.number().int().min(256).max(1920).default(1280),
        height: z.number().int().min(256).max(1080).default(720),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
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

        // Determine generation type and cost based on model
        const generationType = input.model === "ltx-video" ? "video_fal_ltx" : "video_fal_mochi";
        const cost = input.model === "ltx-video" ? 150 : 120;

        // Deduct credits
        await deductCreditsForGeneration(
          ctx.user.id,
          generationType,
          cost,
          `${input.model} video generation`,
          {
            model: input.model,
            duration: input.duration,
            width: input.width,
            height: input.height,
          }
        );

        // Call Fal.ai video generation API
        const modelMap: Record<string, string> = {
          "mochi-1": "fal-ai/mochi-1",
          "ltx-video": "fal-ai/ltx-video",
        };

        const result = await callFalAPI(`/models/${modelMap[input.model]}/requests`, "POST", {
          prompt: input.prompt,
          duration: input.duration,
          width: input.width,
          height: input.height,
        });

        const videoUrl = result.video?.url;
        if (!videoUrl) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "No video URL returned from Fal.ai",
          });
        }

        // Download and save video
        const videoResponse = await fetch(videoUrl);
        const buffer = await videoResponse.arrayBuffer();

        const storageKey = `fal-video-${ctx.user.id}-${Date.now()}`;
        const { key, url } = await storagePut(storageKey, Buffer.from(buffer), "video/mp4");

        // Save to Supabase
        const { data: asset } = await supabase
          .from("assets")
          .insert({
            project_id: input.projectId,
            user_id: ctx.user.id,
            name: `Generated Video - ${input.model} - ${new Date().toLocaleString()}`,
            type: "video",
            storage_url: url,
            storage_key: key,
            mime_type: "video/mp4",
            width: input.width,
            height: input.height,
            duration_seconds: input.duration,
            metadata: {
              model: input.model,
              prompt: input.prompt,
              generatedAt: new Date().toISOString(),
            } as any,
          } as any)
          .select()
          .single();

        return {
          success: true,
          asset: asset,
        };
      } catch (error) {
        console.error("Video generation error:", error);
        throw error instanceof TRPCError
          ? error
          : new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: "Failed to generate video",
            });
      }
    }),
});
