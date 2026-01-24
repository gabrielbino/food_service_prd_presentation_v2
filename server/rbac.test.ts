import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { TRPCError } from "@trpc/server";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createOperatorContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "operator-user",
    email: "operator@example.com",
    name: "Operator User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

describe("RBAC - Role-Based Access Control", () => {
  describe("Admin access", () => {
    it("should allow admin to access analytics", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const kpis = await caller.analytics.getKPIs({});
      
      expect(kpis).toHaveProperty("totalRevenue");
      expect(kpis).toHaveProperty("totalOrders");
      expect(kpis).toHaveProperty("averageTicket");
    });

    it("should allow admin to access stock management", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const lowStock = await caller.stock.getLowStock();
      
      expect(Array.isArray(lowStock)).toBe(true);
    });

    it("should allow admin to list users", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const users = await caller.users.list();
      
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });

    it("should allow admin to update user role", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.users.updateRole({
        userId: 2,
        role: "user",
      });
      
      expect(result.success).toBe(true);
    });
  });

  describe("Operator (non-admin) restrictions", () => {
    it("should deny operator access to analytics", async () => {
      const ctx = createOperatorContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.analytics.getKPIs({})).rejects.toThrow(TRPCError);
    });

    it("should deny operator access to stock management", async () => {
      const ctx = createOperatorContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.stock.getLowStock()).rejects.toThrow(TRPCError);
    });

    it("should deny operator access to user list", async () => {
      const ctx = createOperatorContext();
      const caller = appRouter.createCaller(ctx);

      await expect(caller.users.list()).rejects.toThrow(TRPCError);
    });

    it("should deny operator access to update user roles", async () => {
      const ctx = createOperatorContext();
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.users.updateRole({ userId: 1, role: "admin" })
      ).rejects.toThrow(TRPCError);
    });

    it("should allow operator to access orders", async () => {
      const ctx = createOperatorContext();
      const caller = appRouter.createCaller(ctx);

      const orders = await caller.orders.list();
      
      expect(Array.isArray(orders)).toBe(true);
    });

    it("should allow operator to access products", async () => {
      const ctx = createOperatorContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list();
      
      expect(Array.isArray(products)).toBe(true);
    });
  });
});
