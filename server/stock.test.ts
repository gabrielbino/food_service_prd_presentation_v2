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

describe("stock router", () => {
  it("should get low stock ingredients", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const lowStock = await caller.stock.getLowStock();

    expect(Array.isArray(lowStock)).toBe(true);
    // Low stock items should have stock <= minStockAlert
    lowStock.forEach(ingredient => {
      const stock = parseFloat(ingredient.stockQuantity || "0");
      const minAlert = parseFloat(ingredient.minStockAlert || "0");
      expect(stock).toBeLessThanOrEqual(minAlert);
    });
  });

  it("should get consumption report", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const report = await caller.stock.getConsumptionReport({});

    expect(Array.isArray(report)).toBe(true);
    
    if (report.length > 0) {
      const item = report[0];
      expect(item).toHaveProperty("ingredientId");
      expect(item).toHaveProperty("ingredientName");
      expect(item).toHaveProperty("totalConsumed");
      expect(item).toHaveProperty("movementCount");
      expect(item).toHaveProperty("unit");
      expect(item).toHaveProperty("currentStock");
    }
  });

  it("should add stock to ingredient", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Get first ingredient
    const ingredients = await caller.ingredients.list();
    
    if (ingredients.length > 0) {
      const ingredient = ingredients[0];
      const initialStock = parseFloat(ingredient.stockQuantity || "0");
      const addQuantity = "5.0";

      const result = await caller.stock.addStock({
        ingredientId: ingredient.id,
        quantity: addQuantity,
        notes: "Test stock addition",
      });

      expect(result.success).toBe(true);

      // Verify stock was updated
      const updatedIngredients = await caller.ingredients.list();
      const updatedIngredient = updatedIngredients.find(i => i.id === ingredient.id);
      
      if (updatedIngredient) {
        const newStock = parseFloat(updatedIngredient.stockQuantity || "0");
        expect(newStock).toBeGreaterThan(initialStock);
      }
    }
  });
});
