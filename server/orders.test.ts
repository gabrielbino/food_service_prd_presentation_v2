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

describe("orders router", () => {
  it("should create a new order with items", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First get a product to use in the order
    const products = await caller.products.list();
    const product = products[0];

    const newOrder = await caller.orders.create({
      customerName: "Test Customer",
      customerPhone: "11999999999",
      type: "dine_in",
      totalPrice: "25.90",
      paymentMethod: "cash",
      paymentStatus: "pending",
      notes: "Test order",
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity: 2,
          unitPrice: product.price,
          subtotal: (parseFloat(product.price) * 2).toFixed(2),
        },
      ],
    });

    expect(newOrder).toBeDefined();
    expect(newOrder.customerName).toBe("Test Customer");
    expect(newOrder.type).toBe("dine_in");
    expect(newOrder.status).toBe("pending");
    expect(newOrder.orderNumber).toBeGreaterThan(0);
  });

  it("should list all orders", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const orders = await caller.orders.list();

    expect(Array.isArray(orders)).toBe(true);
    
    if (orders.length > 0) {
      const order = orders[0];
      expect(order).toHaveProperty("id");
      expect(order).toHaveProperty("orderNumber");
      expect(order).toHaveProperty("status");
      expect(order).toHaveProperty("totalPrice");
    }
  });

  it("should get order by id with items", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First create an order
    const products = await caller.products.list();
    const product = products[0];

    const newOrder = await caller.orders.create({
      type: "takeout",
      totalPrice: "30.00",
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
          subtotal: product.price,
        },
      ],
    });

    // Get the order with items
    const order = await caller.orders.getById({ id: newOrder.id });

    expect(order).toBeDefined();
    expect(order?.id).toBe(newOrder.id);
    expect(order?.items).toBeDefined();
    expect(Array.isArray(order?.items)).toBe(true);
    expect(order?.items.length).toBeGreaterThan(0);
  });

  it("should update order status", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // First create an order
    const products = await caller.products.list();
    const product = products[0];

    const newOrder = await caller.orders.create({
      type: "delivery",
      totalPrice: "40.00",
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
          subtotal: product.price,
        },
      ],
    });

    // Update status to preparing
    const result = await caller.orders.updateStatus({
      id: newOrder.id,
      status: "preparing",
    });

    expect(result.success).toBe(true);

    // Verify the update
    const updated = await caller.orders.getById({ id: newOrder.id });
    expect(updated?.status).toBe("preparing");
  });

  it("should get orders by status", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const pendingOrders = await caller.orders.getByStatus({ status: "pending" });

    expect(Array.isArray(pendingOrders)).toBe(true);
    
    // All returned orders should have pending status
    pendingOrders.forEach(order => {
      expect(order.status).toBe("pending");
    });
  });
});
