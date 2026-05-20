import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getSupabaseClient } from "../supabase";
import { TRPCError } from "@trpc/server";

export const projectsRouter = router({
  // List all projects for the current user
  list: protectedProcedure.query(async ({ ctx }) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Supabase client not initialized",
        });
      }

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("user_id", ctx.user.id.toString())
        .order("updated_at", { ascending: false });

      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to fetch projects: ${error.message}`,
        });
      }

      return data || [];
    } catch (error) {
      console.error("[Projects] List error:", error);
      throw error;
    }
  }),

  // Get a single project by ID
  get: protectedProcedure.input(z.object({ projectId: z.string().uuid() })).query(async ({ ctx, input }) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Supabase client not initialized",
        });
      }

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", input.projectId)
        .eq("user_id", ctx.user.id.toString())
        .single();

      if (error) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found",
        });
      }

      return data;
    } catch (error) {
      console.error("[Projects] Get error:", error);
      throw error;
    }
  }),

  // Create a new project
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        status: z.enum(["draft", "in_progress", "completed", "archived"]).optional(),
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
          .from("projects")
          .insert([
            {
              user_id: ctx.user.id.toString(),
              name: input.name,
              description: input.description || null,
              status: input.status || "draft",
              metadata: {},
            } as any,
          ] as any) as any)
          .select()
          .single();

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to create project: ${error.message}`,
          });
        }

        return data;
      } catch (error) {
        console.error("[Projects] Create error:", error);
        throw error;
      }
    }),

  // Update a project
  update: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        status: z.enum(["draft", "in_progress", "completed", "archived"]).optional(),
        thumbnail_url: z.string().optional(),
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
        if (input.description !== undefined) updateData.description = input.description;
        if (input.status !== undefined) updateData.status = input.status;
        if (input.thumbnail_url !== undefined) updateData.thumbnail_url = input.thumbnail_url;
        if (input.metadata !== undefined) updateData.metadata = input.metadata;

        const { data, error } = await ((supabase as any)
          .from("projects")
          .update(updateData)
          .eq("id", input.projectId)
          .eq("user_id", ctx.user.id.toString())
          .select()
          .single());

        if (error) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Failed to update project: ${error.message}`,
          });
        }

        return data;
      } catch (error) {
        console.error("[Projects] Update error:", error);
        throw error;
      }
    }),

  // Delete a project
  delete: protectedProcedure.input(z.object({ projectId: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Supabase client not initialized",
        });
      }

      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", input.projectId)
        .eq("user_id", ctx.user.id.toString());

      if (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Failed to delete project: ${error.message}`,
        });
      }

      return { success: true };
    } catch (error) {
      console.error("[Projects] Delete error:", error);
      throw error;
    }
  }),
});
