import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { generateImage } from "../_core/imageGeneration";
import { invokeLLM } from "../_core/llm";
import { transcribeAudio } from "../_core/voiceTranscription";
import { storagePut } from "../storage";
import { getSupabaseClient } from "../supabase";
import { getDb } from "../db";

export const generationRouter = router({
  // Image Generation
  generateImage: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(10, "Prompt must be at least 10 characters"),
        projectId: z.string().uuid().optional(),
        style: z.string().optional(),
        aspectRatio: z.enum(["1:1", "16:9", "9:16", "4:3"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Deduct credits for image generation
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

        // Get current balance
        // @ts-ignore
        const balanceResult = await db.$client.query(
          `SELECT balance FROM user_credits WHERE user_id = ?`,
          [ctx.user.id]
        );

        if (!Array.isArray(balanceResult) || !balanceResult[0] || balanceResult[0].length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User credit record not found",
          });
        }

        const currentBalance = parseFloat((balanceResult[0][0] as any).balance || "0");
        const creditCost = 10; // Cost for Manus image generation

        if (currentBalance < creditCost) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Insufficient credits. Required: ${creditCost}, Available: ${currentBalance}`,
          });
        }

        const newBalance = currentBalance - creditCost;

        // Update balance and total_used
        // @ts-ignore
        await db.$client.query(
          `UPDATE user_credits SET balance = ?, total_used = total_used + ? WHERE user_id = ?`,
          [newBalance, creditCost, ctx.user.id]
        );

        // Record transaction
        // @ts-ignore
        await db.$client.query(
          `INSERT INTO credit_transactions (user_id, amount, type, generation_type, description, balance_after, metadata) 
           VALUES (?, ?, 'generation', ?, ?, ?, ?)`,
          [
            ctx.user.id,
            -creditCost,
            "image_manus",
            "Manus image generation",
            newBalance,
            JSON.stringify({ prompt: input.prompt, style: input.style, aspectRatio: input.aspectRatio }),
          ]
        );

        const { url: imageUrl } = await generateImage({
          prompt: input.prompt,
        });

        // If projectId provided, save to assets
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

          // Download image and save to S3
          const response = await fetch(imageUrl || "");
          const buffer = await response.arrayBuffer();

          const storageKey = `${ctx.user.id}/generated/${Date.now()}-generated.png`;
          const { key, url } = await storagePut(
            storageKey,
            Buffer.from(buffer),
            "image/png"
          );

          // Save asset metadata
          const { data: asset } = await supabase
            .from("assets")
            .insert({
              project_id: input.projectId,
              user_id: ctx.user.id,
              name: `Generated Image - ${new Date().toLocaleString()}`,
              type: "image",
              storage_url: url,
              storage_key: key,
              mime_type: "image/png",
              file_size: buffer.byteLength,
              metadata: {
                prompt: input.prompt,
                style: input.style,
                aspectRatio: input.aspectRatio,
              },
            } as any)
            .select()
            .single();

          return {
            success: true,
            imageUrl,
            asset: asset || { id: "temp", name: "Generated Image" },
          };
        }

        return {
          success: true,
          imageUrl,
          asset: null,
        };
      } catch (error) {
        console.error("Image generation error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to generate image",
        });
      }
    }),

  // Chat Completion
  chat: protectedProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["user", "assistant", "system"]),
            content: z.string(),
          })
        ),
        projectId: z.string().uuid().optional(),
        systemPrompt: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Deduct credits for chat
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

        // Get current balance
        // @ts-ignore
        const balanceResult = await db.$client.query(
          `SELECT balance FROM user_credits WHERE user_id = ?`,
          [ctx.user.id]
        );

        if (!Array.isArray(balanceResult) || !balanceResult[0] || balanceResult[0].length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User credit record not found",
          });
        }

        const currentBalance = parseFloat((balanceResult[0][0] as any).balance || "0");
        const creditCost = 2; // Cost for chat generation

        if (currentBalance < creditCost) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Insufficient credits. Required: ${creditCost}, Available: ${currentBalance}`,
          });
        }

        const newBalance = currentBalance - creditCost;

        // Update balance and total_used
        // @ts-ignore
        await db.$client.query(
          `UPDATE user_credits SET balance = ?, total_used = total_used + ? WHERE user_id = ?`,
          [newBalance, creditCost, ctx.user.id]
        );

        // Record transaction
        // @ts-ignore
        await db.$client.query(
          `INSERT INTO credit_transactions (user_id, amount, type, generation_type, description, balance_after, metadata) 
           VALUES (?, ?, 'generation', ?, ?, ?, ?)`,
          [
            ctx.user.id,
            -creditCost,
            "chat_generation",
            "AI chat generation",
            newBalance,
            JSON.stringify({ messageCount: input.messages.length }),
          ]
        );

        const messages = [
          {
            role: "system" as const,
            content:
              input.systemPrompt ||
              "You are a creative AI assistant helping users generate compelling prompts for AI media generation. Provide helpful, inspiring suggestions for image, video, and audio prompts.",
          },
          ...input.messages,
        ];

        const response = await invokeLLM({
          messages: messages as any,
        });

        const assistantMessage =
          response.choices[0]?.message?.content || "No response generated";

        return {
          success: true,
          message: assistantMessage,
          role: "assistant",
        };
      } catch (error) {
        console.error("Chat error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to process chat message",
        });
      }
    }),

  // Voice Transcription
  transcribeAudio: protectedProcedure
    .input(
      z.object({
        audioUrl: z.string().url(),
        projectId: z.string().uuid().optional(),
        language: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Deduct credits for voice transcription
        const db = await getDb();
        if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

        // Get current balance
        // @ts-ignore
        const balanceResult = await db.$client.query(
          `SELECT balance FROM user_credits WHERE user_id = ?`,
          [ctx.user.id]
        );

        if (!Array.isArray(balanceResult) || !balanceResult[0] || balanceResult[0].length === 0) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "User credit record not found",
          });
        }

        const currentBalance = parseFloat((balanceResult[0][0] as any).balance || "0");
        const creditCost = 5; // Cost for voice transcription

        if (currentBalance < creditCost) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Insufficient credits. Required: ${creditCost}, Available: ${currentBalance}`,
          });
        }

        const newBalance = currentBalance - creditCost;

        // Update balance and total_used
        // @ts-ignore
        await db.$client.query(
          `UPDATE user_credits SET balance = ?, total_used = total_used + ? WHERE user_id = ?`,
          [newBalance, creditCost, ctx.user.id]
        );

        // Record transaction
        // @ts-ignore
        await db.$client.query(
          `INSERT INTO credit_transactions (user_id, amount, type, generation_type, description, balance_after, metadata) 
           VALUES (?, ?, 'generation', ?, ?, ?, ?)`,
          [
            ctx.user.id,
            -creditCost,
            "voice_transcription",
            "Voice transcription",
            newBalance,
            JSON.stringify({ language: input.language }),
          ]
        );

        const result = (await transcribeAudio({
          audioUrl: input.audioUrl,
          language: input.language,
        })) as any;

        // If projectId provided, save transcription as asset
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

          // Save transcription as asset
          const { data: asset } = await supabase
            .from("assets")
            .insert({
              project_id: input.projectId,
              user_id: ctx.user.id,
              name: `Transcription - ${new Date().toLocaleString()}`,
              type: "document",
              storage_url: input.audioUrl,
              storage_key: `transcription-${Date.now()}`,
              mime_type: "text/plain",
              metadata: {
                transcription: result.text,
                language: result.language,
                segments: result.segments,
              },
            } as any)
            .select()
            .single();

          return {
            success: true,
            transcription: result.text,
            language: result.language,
            asset: asset || { id: "temp", name: "Transcription" },
          };
        }

        return {
          success: true,
          transcription: result.text,
          language: result.language,
          asset: null,
        };
      } catch (error) {
        console.error("Transcription error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to transcribe audio",
        });
      }
    }),

  // Upload and Transcribe Audio
  uploadAndTranscribe: protectedProcedure
    .input(
      z.object({
        fileData: z.instanceof(Buffer),
        fileName: z.string(),
        projectId: z.string().uuid().optional(),
        language: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Upload to S3
        const storageKey = `${ctx.user.id}/audio/${Date.now()}-${input.fileName}`;
        const { key, url } = await storagePut(
          storageKey,
          input.fileData,
          "audio/mpeg"
        );

        // Transcribe
        const result = (await transcribeAudio({
          audioUrl: url,
          language: input.language,
        })) as any;

        // If projectId provided, save both audio and transcription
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

          // Save audio asset
          const { data: audioAsset } = await supabase
            .from("assets")
            .insert({
              project_id: input.projectId,
              user_id: ctx.user.id,
              name: input.fileName,
              type: "audio",
              storage_url: url,
              storage_key: key,
              mime_type: "audio/mpeg",
              file_size: input.fileData.length,
              metadata: {
                transcription: result.text,
                language: result.language,
              },
            } as any)
            .select()
            .single();

          return {
            success: true,
            audioUrl: url,
            transcription: result.text,
            language: result.language,
            asset: audioAsset || { id: "temp", name: input.fileName },
          };
        }

        return {
          success: true,
          audioUrl: url,
          transcription: result.text,
          language: result.language,
          asset: null,
        };
      } catch (error) {
        console.error("Upload and transcribe error:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to upload and transcribe audio",
        });
      }
    }),
});
