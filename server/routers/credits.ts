import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { TRPCError } from "@trpc/server";

export const creditsRouter = router({
  // Get user's current credit balance
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    // @ts-ignore
    const result = await db.$client.query(
      `SELECT balance, total_purchased, total_used FROM user_credits WHERE user_id = ?`,
      [ctx.user.id]
    );

    if (Array.isArray(result) && result[0] && result[0].length > 0) {
      const row = result[0][0] as any;
      return {
        balance: parseFloat(row.balance || "0"),
        totalPurchased: parseFloat(row.total_purchased || "0"),
        totalUsed: parseFloat(row.total_used || "0"),
      };
    }

    // Create initial credit record if doesn't exist
    // @ts-ignore
    await db.$client.query(
      `INSERT INTO user_credits (user_id, balance, total_purchased, total_used) VALUES (?, 0, 0, 0)`,
      [ctx.user.id]
    );

    return { balance: 0, totalPurchased: 0, totalUsed: 0 };
  }),

  // Get credit cost for a generation type
  getCost: publicProcedure
    .input(z.object({ generationType: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      // @ts-ignore
      const result = await db.$client.query(
        `SELECT cost_per_generation, model_name FROM credit_costs WHERE generation_type = ?`,
        [input.generationType]
      );

      if (Array.isArray(result) && result.length > 0 && result[0] && result[0].length > 0) {
        const row = result[0][0] as any;
        return {
          cost: parseFloat(row.cost_per_generation || "0"),
          modelName: row.model_name,
        };
      }

      return { cost: 0, modelName: null };
    }),

  // Deduct credits for generation
  deductCredits: protectedProcedure
    .input(
      z.object({
        generationType: z.string(),
        amount: z.number().positive(),
        description: z.string().optional(),
        metadata: z.any().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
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

      if (currentBalance < input.amount) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Insufficient credits. Required: ${input.amount}, Available: ${currentBalance}`,
        });
      }

      const newBalance = currentBalance - input.amount;

      // Update balance and total_used
      // @ts-ignore
      await db.$client.query(
        `UPDATE user_credits SET balance = ?, total_used = total_used + ? WHERE user_id = ?`,
        [newBalance, input.amount, ctx.user.id]
      );

      // Record transaction
      // @ts-ignore
      await db.$client.query(
        `INSERT INTO credit_transactions (user_id, amount, type, generation_type, description, balance_after, metadata) 
         VALUES (?, ?, 'generation', ?, ?, ?, ?)`,
        [
          ctx.user.id,
          -input.amount,
          input.generationType,
          input.description || null,
          newBalance,
          input.metadata ? JSON.stringify(input.metadata) : null,
        ]
      );

      return {
        success: true,
        newBalance,
        deducted: input.amount,
      };
    }),

  // Add credits (admin only)
  addCredits: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
        amount: z.number().positive(),
        type: z.enum(["purchase", "bonus", "admin_adjustment"]),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      // Check if user is admin
      if (ctx.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only admins can add credits",
        });
      }

      // Get current balance
      // @ts-ignore
      const balanceResult = await db.$client.query(
        `SELECT balance FROM user_credits WHERE user_id = ?`,
        [input.userId]
      );

      let currentBalance = 0;
      if (Array.isArray(balanceResult) && balanceResult[0] && balanceResult[0].length > 0) {
        currentBalance = parseFloat((balanceResult[0][0] as any).balance || "0");
      } else {
        // Create record if doesn't exist
        // @ts-ignore
        await db.$client.query(
          `INSERT INTO user_credits (user_id, balance, total_purchased, total_used) VALUES (?, 0, 0, 0)`,
          [input.userId]
        );
      }

      const newBalance = currentBalance + input.amount;

      // Update balance
      if (input.type === "purchase") {
        // @ts-ignore
        await db.$client.query(
          `UPDATE user_credits SET balance = ?, total_purchased = total_purchased + ? WHERE user_id = ?`,
          [newBalance, input.amount, input.userId]
        );
      } else {
        // @ts-ignore
        await db.$client.query(
          `UPDATE user_credits SET balance = ? WHERE user_id = ?`,
          [newBalance, input.userId]
        );
      }

      // Record transaction
      // @ts-ignore
      await db.$client.query(
        `INSERT INTO credit_transactions (user_id, amount, type, description, balance_after) 
         VALUES (?, ?, ?, ?, ?)`,
        [input.userId, input.amount, input.type, input.description || null, newBalance]
      );

      return {
        success: true,
        newBalance,
        added: input.amount,
      };
    }),

  // Get transaction history
  getTransactionHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      // @ts-ignore
      const result = await db.$client.query(
        `SELECT id, amount, type, generation_type, description, balance_after, created_at 
         FROM credit_transactions 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [ctx.user.id, input.limit, input.offset]
      );

      if (!Array.isArray(result) || !result[0]) return [];

      return (result[0] as any[]).map((row: any) => ({
        id: row.id,
        amount: parseFloat(row.amount || "0"),
        type: row.type,
        generationType: row.generation_type,
        description: row.description,
        balanceAfter: parseFloat(row.balance_after || "0"),
        createdAt: new Date(row.created_at),
      }));
    }),

  // Get available credit packages
  getPackages: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    // @ts-ignore
    const result = await db.$client.query(
      `SELECT id, name, credits, price_sar, discount_percentage, display_order 
       FROM credit_packages 
       WHERE is_active = TRUE 
       ORDER BY display_order ASC`
    );

    if (!Array.isArray(result) || !result[0]) return [];

    return (result[0] as any[]).map((row: any) => ({
      id: row.id,
      name: row.name,
      credits: parseFloat(row.credits || "0"),
      priceSar: parseFloat(row.price_sar || "0"),
      discountPercentage: row.discount_percentage || 0,
    }));
  }),

  // Create credit purchase request
  createPurchaseRequest: protectedProcedure
    .input(
      z.object({
        packageId: z.number().optional(),
        creditsRequested: z.number().positive(),
        priceSar: z.number().positive(),
        paymentMethod: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      // @ts-ignore
      const result = await db.$client.query(
        `INSERT INTO credit_purchase_requests (user_id, package_id, credits_requested, price_sar, payment_method, notes) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          ctx.user.id,
          input.packageId || null,
          input.creditsRequested,
          input.priceSar,
          input.paymentMethod || null,
          input.notes || null,
        ]
      );

      return {
        success: true,
        requestId: (result as any)[0].insertId,
      };
    }),

  // Get user's purchase requests
  getPurchaseRequests: protectedProcedure
    .input(
      z.object({
        status: z.enum(["pending", "completed", "cancelled"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      let query = `SELECT id, credits_requested, price_sar, status, payment_method, created_at, completed_at 
                   FROM credit_purchase_requests 
                   WHERE user_id = ?`;
      const params: any[] = [ctx.user.id];

      if (input.status) {
        query += ` AND status = ?`;
        params.push(input.status);
      }

      query += ` ORDER BY created_at DESC`;

      // @ts-ignore
      const result = await db.$client.query(query, params);

      if (!Array.isArray(result) || !result[0]) return [];

      return (result[0] as any[]).map((row: any) => ({
        id: row.id,
        creditsRequested: parseFloat(row.credits_requested || "0"),
        priceSar: parseFloat(row.price_sar || "0"),
        status: row.status,
        paymentMethod: row.payment_method,
        createdAt: new Date(row.created_at),
        completedAt: row.completed_at ? new Date(row.completed_at) : null,
      }));
    }),
});
