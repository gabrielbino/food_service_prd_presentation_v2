import { eq, desc, sql } from "drizzle-orm";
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

// ===== ANALYTICS =====

export async function getKPIs(startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) return { totalRevenue: "0", totalOrders: 0, averageTicket: "0", completedOrders: 0 };
  
  let query = db.select().from(orders);
  
  if (startDate) {
    query = query.where(sql`${orders.createdAt} >= ${startDate}`) as any;
  }
  if (endDate) {
    query = query.where(sql`${orders.createdAt} <= ${endDate}`) as any;
  }
  
  const allOrders = await query;
  
  const totalRevenue = allOrders
    .filter(o => o.paymentStatus === "paid")
    .reduce((sum, order) => sum + parseFloat(order.totalPrice), 0);
  
  const totalOrders = allOrders.length;
  const completedOrders = allOrders.filter(o => o.status === "completed").length;
  const averageTicket = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0";
  
  return {
    totalRevenue: totalRevenue.toFixed(2),
    totalOrders,
    averageTicket,
    completedOrders,
  };
}

export async function getSalesByPeriod(period: "day" | "week" | "month", startDate?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const allOrders = await db
    .select()
    .from(orders)
    .where(sql`${orders.paymentStatus} = 'paid'`);
  
  // Group by date
  const salesByDate: Record<string, { date: string; revenue: number; orders: number }> = {};
  
  allOrders.forEach(order => {
    const date = new Date(order.createdAt).toISOString().split('T')[0];
    if (!salesByDate[date]) {
      salesByDate[date] = { date, revenue: 0, orders: 0 };
    }
    salesByDate[date].revenue += parseFloat(order.totalPrice);
    salesByDate[date].orders += 1;
  });
  
  return Object.values(salesByDate).sort((a, b) => a.date.localeCompare(b.date));
}

export async function getProductABCAnalysis(startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) return [];
  
  // Get all order items
  const items = await db.select().from(orderItems);
  
  // Group by product and calculate total revenue
  const productSales: Record<string, { productName: string; quantity: number; revenue: number }> = {};
  
  items.forEach(item => {
    if (!productSales[item.productId]) {
      productSales[item.productId] = {
        productName: item.productName,
        quantity: 0,
        revenue: 0,
      };
    }
    productSales[item.productId].quantity += item.quantity;
    productSales[item.productId].revenue += parseFloat(item.subtotal);
  });
  
  // Sort by revenue descending
  const sorted = Object.values(productSales).sort((a, b) => b.revenue - a.revenue);
  
  // Calculate total revenue
  const totalRevenue = sorted.reduce((sum, p) => sum + p.revenue, 0);
  
  // Classify into ABC
  let cumulativeRevenue = 0;
  const classified = sorted.map(product => {
    cumulativeRevenue += product.revenue;
    const percentage = (cumulativeRevenue / totalRevenue) * 100;
    
    let category: "A" | "B" | "C";
    if (percentage <= 80) {
      category = "A";
    } else if (percentage <= 95) {
      category = "B";
    } else {
      category = "C";
    }
    
    return {
      ...product,
      category,
      revenuePercentage: ((product.revenue / totalRevenue) * 100).toFixed(2),
    };
  });
  
  return classified;
}

export async function getPeakHoursAnalysis(startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) return [];
  
  const allOrders = await db.select().from(orders);
  
  // Group by hour
  const ordersByHour: Record<number, number> = {};
  
  for (let i = 0; i < 24; i++) {
    ordersByHour[i] = 0;
  }
  
  allOrders.forEach(order => {
    const hour = new Date(order.createdAt).getHours();
    ordersByHour[hour] += 1;
  });
  
  return Object.entries(ordersByHour).map(([hour, count]) => ({
    hour: `${hour.padStart(2, '0')}:00`,
    orders: count,
  }));
}


// ===== STOCK MANAGEMENT =====

/**
 * Process automatic stock deduction based on recipe items
 * Called when an order is created
 */
export async function processStockDeduction(orderId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Get all items from the order
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  
  for (const item of items) {
    // Get recipe items for this product
    const recipeItemsList = await db
      .select()
      .from(recipeItems)
      .where(eq(recipeItems.productId, item.productId));
    
    // Deduct stock for each ingredient
    for (const recipe of recipeItemsList) {
      const quantityToDeduct = parseFloat(recipe.quantityUsed) * item.quantity;
      
      // Get current stock
      const ingredient = await db
        .select()
        .from(ingredients)
        .where(eq(ingredients.id, recipe.ingredientId))
        .limit(1);
      
      if (ingredient.length > 0) {
        const currentStock = parseFloat(ingredient[0].stockQuantity || "0");
        const newStock = Math.max(0, currentStock - quantityToDeduct);
        
        // Update stock
        await db
          .update(ingredients)
          .set({ stockQuantity: newStock.toString() })
          .where(eq(ingredients.id, recipe.ingredientId));
        
        // Create stock movement record
        await createStockMovement({
          ingredientId: recipe.ingredientId,
          type: "sale",
          quantity: quantityToDeduct.toString(),
          orderId: orderId,
          notes: `${item.productName} (${item.quantity}x)`,
          createdBy: null,
        });
      }
    }
  }
}

/**
 * Get ingredients with low stock (below minimum alert threshold)
 */
export async function getLowStockIngredients(): Promise<Ingredient[]> {
  const db = await getDb();
  if (!db) return [];
  
  const allIngredients = await db.select().from(ingredients);
  
  return allIngredients.filter(ingredient => {
    const stock = parseFloat(ingredient.stockQuantity || "0");
    const minAlert = parseFloat(ingredient.minStockAlert || "0");
    return stock <= minAlert && minAlert > 0;
  });
}

/**
 * Get stock consumption report by ingredient
 */
export async function getStockConsumptionReport(startDate?: string, endDate?: string) {
  const db = await getDb();
  if (!db) return [];
  
  let movements = await db.select().from(stockMovements).where(eq(stockMovements.type, "sale"));
  
  // Filter by date if provided
  if (startDate || endDate) {
    movements = movements.filter(m => {
      const movementDate = new Date(m.createdAt).toISOString().split('T')[0];
      if (startDate && movementDate < startDate) return false;
      if (endDate && movementDate > endDate) return false;
      return true;
    });
  }
  
  // Group by ingredient
  const consumptionByIngredient: Record<string, { ingredientId: string; totalConsumed: number; movementCount: number }> = {};
  
  for (const movement of movements) {
    if (!consumptionByIngredient[movement.ingredientId]) {
      consumptionByIngredient[movement.ingredientId] = {
        ingredientId: movement.ingredientId,
        totalConsumed: 0,
        movementCount: 0,
      };
    }
    consumptionByIngredient[movement.ingredientId].totalConsumed += parseFloat(movement.quantity);
    consumptionByIngredient[movement.ingredientId].movementCount += 1;
  }
  
  // Get ingredient details
  const result = [];
  for (const consumption of Object.values(consumptionByIngredient)) {
    const ingredient = await db
      .select()
      .from(ingredients)
      .where(eq(ingredients.id, consumption.ingredientId))
      .limit(1);
    
    if (ingredient.length > 0) {
      result.push({
        ...consumption,
        ingredientName: ingredient[0].name,
        unit: ingredient[0].unit,
        currentStock: ingredient[0].stockQuantity,
      });
    }
  }
  
  return result.sort((a, b) => b.totalConsumed - a.totalConsumed);
}


// ===== USER MANAGEMENT =====

/**
 * Get all users (Admin only)
 */
export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(users);
}

/**
 * Update user role (Admin only)
 */
export async function updateUserRole(userId: number, role: "admin" | "user"): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({ role }).where(eq(users.id, userId));
}
