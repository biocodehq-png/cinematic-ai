import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getSupabaseClient } from "../supabase";
import { TRPCError } from "@trpc/server";
import { storagePut } from "../storage";

export const assetsRouter = router({
  // Upload an asset
  upload: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        name: z.string().min(1).max(255),
        type: z.enum(["video", "image", "audio", "document"]),
        fileData: z.instanceof(Buffer),
        mimeType: z.string(),
        fileSize: z.number().positive(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Supabase client not initialized",
          });
        }

        // Verify project exists and user owns it
        const { data: project, error: projectError } = await (supabase
          .from("projects")
          .select("id")
          .eq("id", input.projectId)
          .eq("user_id", ctx.user.id.toString())
          .single() as any);

        if (projectError || !project) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Project not found or you don't have access",
          });
        }

        // Upload file to S3
        const fileExt = input.name.split(".").pop() || "bin";
        const storageKey = `projects/${input.projectId}/assets/${Date.now()}.${fileExt}`;
        const { url: storageUrl, key } = await storagePut(
          storageKey,
          input.fileData,
          input.mimeType
        );

        // Create asset record in Supabase
        const { data: asset, error: assetError } = await ((supabase
          .from("assets")
          .insert([
            {
              project_id: input.projectId,
              user_id: ctx.user.id.toString(),
              name: input.name,
              type: input.type,
              storage_url: storageUrl,
              storage_key: key,
              mime_type: input.mimeType,
              file_size: input.fileSize,
              metadata: {},
            },
          ] as any)
          .select()) as any);

        if (assetError) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to create asset record: ${assetError.message}`,
          });
        }

        return asset?.[0] || { success: true };
      } catch (error) {
        console.error("[Assets] Upload error:", error);
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Upload failed",
        });
      }
    }),

  // List assets for a project
  listByProject: protectedProcedure
    .input(z.object({ projectId: z.string().uuid().optional() }))
    .query(async ({ ctx, input }) => {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Supabase client not initialized",
          });
        }

        let query = supabase
          .from("assets")
          .select("*")
          .eq("user_id", ctx.user.id.toString());

        if (input.projectId) {
          query = query.eq("project_id", input.projectId);
        }

        const { data, error } = await query.order("created_at", { ascending: false });

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to fetch assets: ${error.message}`,
          });
        }

        return data || [];
      } catch (error) {
        console.error("[Assets] ListByProject error:", error);
        throw error;
      }
    }),

  // Get a single asset
  get: protectedProcedure.input(z.object({ assetId: z.string().uuid() })).query(async ({ ctx, input }) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Supabase client not initialized",
        });
      }

      const { data, error } = await supabase
        .from("assets")
        .select("*")
        .eq("id", input.assetId)
        .eq("user_id", ctx.user.id.toString())
        .single();

      if (error) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Asset not found",
        });
      }

      return data;
    } catch (error) {
      console.error("[Assets] Get error:", error);
      throw error;
    }
  }),

  // Create asset metadata (after file is uploaded to S3)
  create: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid().optional(),
        name: z.string().min(1).max(255),
        type: z.enum(["video", "image", "audio", "document"]),
        storage_url: z.string().url(),
        storage_key: z.string(),
        mime_type: z.string().optional(),
        file_size: z.number().optional(),
        duration_seconds: z.number().optional(),
        width: z.number().optional(),
        height: z.number().optional(),
        metadata: z.any().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Supabase client not initialized",
          });
        }

        const { data, error } = await (supabase
          .from("assets")
          .insert([
            {
              project_id: input.projectId || null,
              user_id: ctx.user.id.toString(),
              name: input.name,
              type: input.type,
              storage_url: input.storage_url,
              storage_key: input.storage_key,
              mime_type: input.mime_type || null,
              file_size: input.file_size || null,
              duration_seconds: input.duration_seconds || null,
              width: input.width || null,
              height: input.height || null,
              metadata: input.metadata || {},
            } as any,
          ] as any) as any)
          .select()
          .single();

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to create asset: ${error.message}`,
          });
        }

        return data;
      } catch (error) {
        console.error("[Assets] Create error:", error);
        throw error;
      }
    }),

  // Update asset metadata
  update: protectedProcedure
    .input(
      z.object({
        assetId: z.string().uuid(),
        name: z.string().min(1).max(255).optional(),
        projectId: z.string().uuid().nullable().optional(),
        metadata: z.any().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const supabase = getSupabaseClient();
        if (!supabase) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Supabase client not initialized",
          });
        }

        const updateData: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };

        if (input.name !== undefined) updateData.name = input.name;
        if (input.projectId !== undefined) updateData.project_id = input.projectId;
        if (input.metadata !== undefined) updateData.metadata = input.metadata;

        const { data, error } = await ((supabase as any)
          .from("assets")
          .update(updateData)
          .eq("id", input.assetId)
          .eq("user_id", ctx.user.id.toString())
          .select()
          .single());

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to update asset: ${error.message}`,
          });
        }

        return data;
      } catch (error) {
        console.error("[Assets] Update error:", error);
        throw error;
      }
    }),

  // Delete an asset
  delete: protectedProcedure.input(z.object({ assetId: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Supabase client not initialized",
        });
      }

      const { error } = await supabase
        .from("assets")
        .delete()
        .eq("id", input.assetId)
        .eq("user_id", ctx.user.id.toString());

      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to delete asset: ${error.message}`,
        });
      }

      return { success: true };
    } catch (error) {
      console.error("[Assets] Delete error:", error);
      throw error;
    }
  }),
});
