import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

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

describe("products router", () => {
  it("should list all products", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const products = await caller.products.list();

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);
    
    // Check first product structure
    const product = products[0];
    expect(product).toHaveProperty("id");
    expect(product).toHaveProperty("name");
    expect(product).toHaveProperty("price");
    expect(product).toHaveProperty("category");
  });

  it("should get product by id", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First get all products to get a valid ID
    const products = await caller.products.list();
    const firstProduct = products[0];

    const product = await caller.products.getById({ id: firstProduct.id });

    expect(product).toBeDefined();
    expect(product?.id).toBe(firstProduct.id);
    expect(product?.name).toBe(firstProduct.name);
  });

  it("should create a new product", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const newProduct = await caller.products.create({
      name: "Test Product",
      description: "Test Description",
      price: "19.90",
      category: "Test Category",
      available: 1,
      preparationTime: 10,
    });

    expect(newProduct).toBeDefined();
    expect(newProduct.name).toBe("Test Product");
    expect(newProduct.price).toBe("19.90");
    expect(newProduct.category).toBe("Test Category");
  });

  it("should update a product", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First create a product
    const newProduct = await caller.products.create({
      name: "Product to Update",
      price: "20.00",
      category: "Test",
    });

    // Update it
    const result = await caller.products.update({
      id: newProduct.id,
      changes: {
        name: "Updated Product",
        price: "25.00",
      },
    });

    expect(result.success).toBe(true);

    // Verify the update
    const updated = await caller.products.getById({ id: newProduct.id });
    expect(updated?.name).toBe("Updated Product");
    expect(updated?.price).toBe("25.00");
  });
});
