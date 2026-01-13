import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "operator", "chef"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Products (Menu Items)
 */
export const products = mysqlTable("products", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: varchar("price", { length: 20 }).notNull(), // Store as string to avoid decimal issues
  category: varchar("category", { length: 100 }).notNull(),
  imageUrl: text("imageUrl"),
  available: int("available").default(1).notNull(), // 1 = true, 0 = false
  preparationTime: int("preparationTime").default(15), // minutes
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Ingredients for inventory management
 */
export const ingredients = mysqlTable("ingredients", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  name: varchar("name", { length: 255 }).notNull(),
  unit: varchar("unit", { length: 50 }).notNull(), // kg, g, L, ml, unit
  stockQuantity: varchar("stockQuantity", { length: 20 }).notNull().default("0"),
  minStockAlert: varchar("minStockAlert", { length: 20 }).notNull().default("0"),
  costPerUnit: varchar("costPerUnit", { length: 20 }).notNull().default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Ingredient = typeof ingredients.$inferSelect;
export type InsertIngredient = typeof ingredients.$inferInsert;

/**
 * Recipe Items (Ficha Técnica) - Links products to ingredients
 */
export const recipeItems = mysqlTable("recipeItems", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  productId: varchar("productId", { length: 36 }).notNull(),
  ingredientId: varchar("ingredientId", { length: 36 }).notNull(),
  quantityUsed: varchar("quantityUsed", { length: 20 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RecipeItem = typeof recipeItems.$inferSelect;
export type InsertRecipeItem = typeof recipeItems.$inferInsert;

/**
 * Orders
 */
export const orders = mysqlTable("orders", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  orderNumber: int("orderNumber").notNull(), // Sequential number for display
  customerName: varchar("customerName", { length: 255 }),
  customerPhone: varchar("customerPhone", { length: 20 }),
  type: mysqlEnum("type", ["dine_in", "takeout", "delivery"]).notNull(),
  status: mysqlEnum("status", ["pending", "preparing", "ready", "completed", "cancelled"]).default("pending").notNull(),
  totalPrice: varchar("totalPrice", { length: 20 }).notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "refunded"]).default("pending").notNull(),
  notes: text("notes"),
  createdBy: int("createdBy"), // User ID
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Order Items
 */
export const orderItems = mysqlTable("orderItems", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  orderId: varchar("orderId", { length: 36 }).notNull(),
  productId: varchar("productId", { length: 36 }).notNull(),
  productName: varchar("productName", { length: 255 }).notNull(), // Snapshot
  quantity: int("quantity").notNull(),
  unitPrice: varchar("unitPrice", { length: 20 }).notNull(),
  subtotal: varchar("subtotal", { length: 20 }).notNull(),
  modifiers: text("modifiers"), // JSON string
  status: mysqlEnum("status", ["pending", "preparing", "ready"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/**
 * Stock Movements for audit trail
 */
export const stockMovements = mysqlTable("stockMovements", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  ingredientId: varchar("ingredientId", { length: 36 }).notNull(),
  quantity: varchar("quantity", { length: 20 }).notNull(), // Positive = addition, Negative = deduction
  type: mysqlEnum("type", ["purchase", "sale", "adjustment", "waste"]).notNull(),
  orderId: varchar("orderId", { length: 36 }), // If related to an order
  notes: text("notes"),
  createdBy: int("createdBy"), // User ID
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockMovement = typeof stockMovements.$inferSelect;
export type InsertStockMovement = typeof stockMovements.$inferInsert;