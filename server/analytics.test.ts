import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("analytics router", () => {
  it("should get KPIs", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const kpis = await caller.analytics.getKPIs({});

    expect(kpis).toBeDefined();
    expect(kpis).toHaveProperty("totalRevenue");
    expect(kpis).toHaveProperty("totalOrders");
    expect(kpis).toHaveProperty("averageTicket");
    expect(kpis).toHaveProperty("completedOrders");
    
    expect(typeof kpis.totalRevenue).toBe("string");
    expect(typeof kpis.totalOrders).toBe("number");
    expect(typeof kpis.averageTicket).toBe("string");
    expect(typeof kpis.completedOrders).toBe("number");
  });

  it("should get sales by period", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const sales = await caller.analytics.getSalesByPeriod({ period: "week" });

    expect(Array.isArray(sales)).toBe(true);
    
    if (sales.length > 0) {
      const sale = sales[0];
      expect(sale).toHaveProperty("date");
      expect(sale).toHaveProperty("revenue");
      expect(sale).toHaveProperty("orders");
    }
  });

  it("should get product ABC analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const abcData = await caller.analytics.getProductABC({});

    expect(Array.isArray(abcData)).toBe(true);
    
    if (abcData.length > 0) {
      const product = abcData[0];
      expect(product).toHaveProperty("productName");
      expect(product).toHaveProperty("quantity");
      expect(product).toHaveProperty("revenue");
      expect(product).toHaveProperty("category");
      expect(product).toHaveProperty("revenuePercentage");
      
      // Category should be A, B, or C
      expect(["A", "B", "C"]).toContain(product.category);
    }
  });

  it("should get peak hours analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const peakHours = await caller.analytics.getPeakHours({});

    expect(Array.isArray(peakHours)).toBe(true);
    expect(peakHours.length).toBe(24); // Should have 24 hours
    
    const hour = peakHours[0];
    expect(hour).toHaveProperty("hour");
    expect(hour).toHaveProperty("orders");
    expect(typeof hour.orders).toBe("number");
  });
});
