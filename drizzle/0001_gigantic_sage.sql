CREATE TABLE `ingredients` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`unit` varchar(50) NOT NULL,
	`stockQuantity` varchar(20) NOT NULL DEFAULT '0',
	`minStockAlert` varchar(20) NOT NULL DEFAULT '0',
	`costPerUnit` varchar(20) NOT NULL DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ingredients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orderItems` (
	`id` varchar(36) NOT NULL,
	`orderId` varchar(36) NOT NULL,
	`productId` varchar(36) NOT NULL,
	`productName` varchar(255) NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` varchar(20) NOT NULL,
	`subtotal` varchar(20) NOT NULL,
	`modifiers` text,
	`status` enum('pending','preparing','ready') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orderItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` varchar(36) NOT NULL,
	`orderNumber` int NOT NULL,
	`customerName` varchar(255),
	`customerPhone` varchar(20),
	`type` enum('dine_in','takeout','delivery') NOT NULL,
	`status` enum('pending','preparing','ready','completed','cancelled') NOT NULL DEFAULT 'pending',
	`totalPrice` varchar(20) NOT NULL,
	`paymentMethod` varchar(50),
	`paymentStatus` enum('pending','paid','refunded') NOT NULL DEFAULT 'pending',
	`notes` text,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`price` varchar(20) NOT NULL,
	`category` varchar(100) NOT NULL,
	`imageUrl` text,
	`available` int NOT NULL DEFAULT 1,
	`preparationTime` int DEFAULT 15,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recipeItems` (
	`id` varchar(36) NOT NULL,
	`productId` varchar(36) NOT NULL,
	`ingredientId` varchar(36) NOT NULL,
	`quantityUsed` varchar(20) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recipeItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stockMovements` (
	`id` varchar(36) NOT NULL,
	`ingredientId` varchar(36) NOT NULL,
	`quantity` varchar(20) NOT NULL,
	`type` enum('purchase','sale','adjustment','waste') NOT NULL,
	`orderId` varchar(36),
	`notes` text,
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `stockMovements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','operator','chef') NOT NULL DEFAULT 'user';