import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Products
  products: router({
    list: publicProcedure.query(async () => {
      return await db.getAllProducts();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductById(input.id);
      }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        price: z.string(),
        category: z.string(),
        imageUrl: z.string().optional(),
        available: z.number().optional(),
        preparationTime: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createProduct(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.string(),
        changes: z.object({
          name: z.string().optional(),
          description: z.string().optional(),
          price: z.string().optional(),
          category: z.string().optional(),
          imageUrl: z.string().optional(),
          available: z.number().optional(),
          preparationTime: z.number().optional(),
        }),
      }))
      .mutation(async ({ input }) => {
        await db.updateProduct(input.id, input.changes);
        return { success: true };
      }),
  }),

  // Orders
  orders: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllOrders();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        const order = await db.getOrderById(input.id);
        if (!order) return null;
        
        const items = await db.getOrderItemsByOrderId(input.id);
        return { ...order, items };
      }),
    
    getByStatus: protectedProcedure
      .input(z.object({ status: z.string() }))
      .query(async ({ input }) => {
        return await db.getOrdersByStatus(input.status);
      }),
    
    create: protectedProcedure
      .input(z.object({
        customerName: z.string().optional(),
        customerPhone: z.string().optional(),
        type: z.enum(["dine_in", "takeout", "delivery"]),
        totalPrice: z.string(),
        paymentMethod: z.string().optional(),
        paymentStatus: z.enum(["pending", "paid", "refunded"]).optional(),
        notes: z.string().optional(),
        items: z.array(z.object({
          productId: z.string(),
          productName: z.string(),
          quantity: z.number(),
          unitPrice: z.string(),
          subtotal: z.string(),
          modifiers: z.string().optional(),
        })),
      }))
      .mutation(async ({ input, ctx }) => {
        const { items, ...orderData } = input;
        
        // Create order
        const order = await db.createOrder({
          ...orderData,
          createdBy: ctx.user?.id,
        });
        
        // Create order items
        for (const item of items) {
          await db.createOrderItem({
            orderId: order.id,
            ...item,
          });
        }
        
        // Process automatic stock deduction
        try {
          await db.processStockDeduction(order.id);
        } catch (error) {
          console.error("[Stock] Failed to process stock deduction:", error);
          // Don't fail the order creation if stock deduction fails
        }
        
        return order;
      }),
    
    updateStatus: protectedProcedure
      .input(z.object({
        id: z.string(),
        status: z.enum(["pending", "preparing", "ready", "completed", "cancelled"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateOrderStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  // Ingredients
  ingredients: router({
    list: protectedProcedure.query(async () => {
      return await db.getAllIngredients();
    }),
    
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        unit: z.string(),
        stockQuantity: z.string().optional(),
        minStockAlert: z.string().optional(),
        costPerUnit: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createIngredient(input);
      }),
    
    updateStock: protectedProcedure
      .input(z.object({
        id: z.string(),
        quantity: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateIngredientStock(input.id, input.quantity);
        return { success: true };
      }),
  }),

  // Recipe Items
  recipes: router({
    getByProductId: protectedProcedure
      .input(z.object({ productId: z.string() }))
      .query(async ({ input }) => {
        return await db.getRecipeItemsByProductId(input.productId);
      }),
    
    create: protectedProcedure
      .input(z.object({
        productId: z.string(),
        ingredientId: z.string(),
        quantityUsed: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await db.createRecipeItem(input);
      }),
  }),

  // Analytics
  analytics: router({
    getKPIs: adminProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getKPIs(input.startDate, input.endDate);
      }),
    
    getSalesByPeriod: adminProcedure
      .input(z.object({
        period: z.enum(["day", "week", "month"]),
        startDate: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getSalesByPeriod(input.period, input.startDate);
      }),
    
    getProductABC: adminProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getProductABCAnalysis(input.startDate, input.endDate);
      }),
    
    getPeakHours: adminProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getPeakHoursAnalysis(input.startDate, input.endDate);
      }),
  }),

  // Stock Management
  stock: router({
    getLowStock: adminProcedure.query(async () => {
      return await db.getLowStockIngredients();
    }),
    
    getConsumptionReport: adminProcedure
      .input(z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getStockConsumptionReport(input.startDate, input.endDate);
      }),
    
    addStock: adminProcedure
      .input(z.object({
        ingredientId: z.string(),
        quantity: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Get current stock
        const ingredients = await db.getAllIngredients();
        const ingredient = ingredients.find(i => i.id === input.ingredientId);
        
        if (!ingredient) {
          throw new Error("Ingredient not found");
        }
        
        const currentStock = parseFloat(ingredient.stockQuantity || "0");
        const addQuantity = parseFloat(input.quantity);
        const newStock = currentStock + addQuantity;
        
        // Update stock
        await db.updateIngredientStock(input.ingredientId, newStock.toString());
        
        // Create movement record
        await db.createStockMovement({
          ingredientId: input.ingredientId,
          type: "purchase",
          quantity: input.quantity,
          notes: input.notes || "Compra de estoque",
          createdBy: ctx.user?.id || null,
        });
        
        return { success: true };
      }),
  }),

  // User Management (Admin only)
  users: router({
    list: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),
    
    updateRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(["admin", "user"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
