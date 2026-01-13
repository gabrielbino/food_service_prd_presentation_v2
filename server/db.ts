import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, Product, InsertProduct, orders, Order, InsertOrder, orderItems, OrderItem, InsertOrderItem, ingredients, Ingredient, InsertIngredient, recipeItems, RecipeItem, InsertRecipeItem, stockMovements, StockMovement, InsertStockMovement } from "../drizzle/schema";
import { ENV } from './_core/env';
import { nanoid } from 'nanoid';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ===== PRODUCTS =====

export async function createProduct(product: Omit<InsertProduct, 'id'>): Promise<Product> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = nanoid();
  await db.insert(products).values({ ...product, id });
  
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0]!;
}

export async function getAllProducts(): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(products);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function updateProduct(id: string, changes: Partial<InsertProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(products).set(changes).where(eq(products.id, id));
}

// ===== ORDERS =====

export async function createOrder(order: Omit<InsertOrder, 'id' | 'orderNumber'>): Promise<Order> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = nanoid();
  
  // Get next order number
  const lastOrder = await db.select().from(orders).orderBy(desc(orders.orderNumber)).limit(1);
  const orderNumber = lastOrder.length > 0 ? lastOrder[0].orderNumber + 1 : 1;
  
  await db.insert(orders).values({ ...order, id, orderNumber });
  
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0]!;
}

export async function getAllOrders(): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0];
}

export async function getOrdersByStatus(status: string): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(orders).where(eq(orders.status, status as any)).orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(id: string, status: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const changes: any = { status };
  if (status === 'completed') {
    changes.completedAt = new Date();
  }
  
  await db.update(orders).set(changes).where(eq(orders.id, id));
}

// ===== ORDER ITEMS =====

export async function createOrderItem(item: Omit<InsertOrderItem, 'id'>): Promise<OrderItem> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = nanoid();
  await db.insert(orderItems).values({ ...item, id });
  
  const result = await db.select().from(orderItems).where(eq(orderItems.id, id)).limit(1);
  return result[0]!;
}

export async function getOrderItemsByOrderId(orderId: string): Promise<OrderItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function updateOrderItemStatus(id: string, status: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(orderItems).set({ status: status as any }).where(eq(orderItems.id, id));
}

// ===== INGREDIENTS =====

export async function createIngredient(ingredient: Omit<InsertIngredient, 'id'>): Promise<Ingredient> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = nanoid();
  await db.insert(ingredients).values({ ...ingredient, id });
  
  const result = await db.select().from(ingredients).where(eq(ingredients.id, id)).limit(1);
  return result[0]!;
}

export async function getAllIngredients(): Promise<Ingredient[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(ingredients);
}

export async function updateIngredientStock(id: string, quantity: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(ingredients).set({ stockQuantity: quantity }).where(eq(ingredients.id, id));
}

// ===== RECIPE ITEMS =====

export async function createRecipeItem(item: Omit<InsertRecipeItem, 'id'>): Promise<RecipeItem> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = nanoid();
  await db.insert(recipeItems).values({ ...item, id });
  
  const result = await db.select().from(recipeItems).where(eq(recipeItems.id, id)).limit(1);
  return result[0]!;
}

export async function getRecipeItemsByProductId(productId: string): Promise<RecipeItem[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(recipeItems).where(eq(recipeItems.productId, productId));
}

// ===== STOCK MOVEMENTS =====

export async function createStockMovement(movement: Omit<InsertStockMovement, 'id'>): Promise<StockMovement> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const id = nanoid();
  await db.insert(stockMovements).values({ ...movement, id });
  
  const result = await db.select().from(stockMovements).where(eq(stockMovements.id, id)).limit(1);
  return result[0]!;
}

export async function getStockMovementsByIngredientId(ingredientId: string): Promise<StockMovement[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(stockMovements).where(eq(stockMovements.ingredientId, ingredientId)).orderBy(desc(stockMovements.createdAt));
}
