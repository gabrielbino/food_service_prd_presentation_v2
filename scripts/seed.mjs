import { drizzle } from 'drizzle-orm/mysql2';
import { products, ingredients, recipeItems } from '../drizzle/schema.js';
import { nanoid } from 'nanoid';
import 'dotenv/config';

const db = drizzle(process.env.DATABASE_URL);

const seedData = {
  products: [
    {
      id: nanoid(),
      name: 'X-Burger Clássico',
      description: 'Hambúrguer 180g, queijo, alface, tomate, cebola e molho especial',
      price: '25.90',
      category: 'Burgers',
      available: 1,
      preparationTime: 15,
    },
    {
      id: nanoid(),
      name: 'X-Bacon',
      description: 'Hambúrguer 180g, bacon crocante, queijo, alface e molho barbecue',
      price: '28.90',
      category: 'Burgers',
      available: 1,
      preparationTime: 18,
    },
    {
      id: nanoid(),
      name: 'X-Salada',
      description: 'Hambúrguer 180g, queijo, alface, tomate, cebola, milho e ervilha',
      price: '27.90',
      category: 'Burgers',
      available: 1,
      preparationTime: 15,
    },
    {
      id: nanoid(),
      name: 'Batata Frita Grande',
      description: 'Porção grande de batata frita crocante',
      price: '15.90',
      category: 'Acompanhamentos',
      available: 1,
      preparationTime: 10,
    },
    {
      id: nanoid(),
      name: 'Refrigerante Lata',
      description: 'Coca-Cola, Guaraná ou Fanta 350ml',
      price: '6.00',
      category: 'Bebidas',
      available: 1,
      preparationTime: 1,
    },
    {
      id: nanoid(),
      name: 'Suco Natural',
      description: 'Laranja, limão ou maracujá 500ml',
      price: '12.00',
      category: 'Bebidas',
      available: 1,
      preparationTime: 5,
    },
    {
      id: nanoid(),
      name: 'Combo X-Burger',
      description: 'X-Burger + Batata Média + Refrigerante',
      price: '38.90',
      category: 'Combos',
      available: 1,
      preparationTime: 20,
    },
    {
      id: nanoid(),
      name: 'Hot Dog Completo',
      description: 'Salsicha, purê, batata palha, milho, ervilha, queijo ralado e molhos',
      price: '18.90',
      category: 'Hot Dogs',
      available: 1,
      preparationTime: 12,
    },
  ],
  
  ingredients: [
    {
      id: nanoid(),
      name: 'Pão de Hambúrguer',
      unit: 'unidade',
      stockQuantity: '100',
      minStockAlert: '20',
      costPerUnit: '1.50',
    },
    {
      id: nanoid(),
      name: 'Hambúrguer 180g',
      unit: 'unidade',
      stockQuantity: '80',
      minStockAlert: '15',
      costPerUnit: '5.00',
    },
    {
      id: nanoid(),
      name: 'Queijo Cheddar',
      unit: 'fatia',
      stockQuantity: '150',
      minStockAlert: '30',
      costPerUnit: '0.80',
    },
    {
      id: nanoid(),
      name: 'Alface',
      unit: 'folha',
      stockQuantity: '200',
      minStockAlert: '40',
      costPerUnit: '0.30',
    },
    {
      id: nanoid(),
      name: 'Tomate',
      unit: 'fatia',
      stockQuantity: '180',
      minStockAlert: '35',
      costPerUnit: '0.40',
    },
    {
      id: nanoid(),
      name: 'Bacon',
      unit: 'fatia',
      stockQuantity: '120',
      minStockAlert: '25',
      costPerUnit: '1.20',
    },
    {
      id: nanoid(),
      name: 'Batata Congelada',
      unit: 'kg',
      stockQuantity: '25',
      minStockAlert: '5',
      costPerUnit: '8.00',
    },
    {
      id: nanoid(),
      name: 'Refrigerante Lata',
      unit: 'unidade',
      stockQuantity: '150',
      minStockAlert: '30',
      costPerUnit: '2.50',
    },
  ],
};

async function seed() {
  console.log('🌱 Starting seed...');
  
  try {
    // Insert products
    console.log('📦 Inserting products...');
    for (const product of seedData.products) {
      await db.insert(products).values(product);
      console.log(`  ✓ ${product.name}`);
    }
    
    // Insert ingredients
    console.log('🥬 Inserting ingredients...');
    for (const ingredient of seedData.ingredients) {
      await db.insert(ingredients).values(ingredient);
      console.log(`  ✓ ${ingredient.name}`);
    }
    
    // Create recipe items (linking products to ingredients)
    console.log('📝 Creating recipe items...');
    const xBurgerProduct = seedData.products[0]; // X-Burger Clássico
    const pao = seedData.ingredients[0];
    const hamburguer = seedData.ingredients[1];
    const queijo = seedData.ingredients[2];
    const alface = seedData.ingredients[3];
    const tomate = seedData.ingredients[4];
    
    const xBurgerRecipe = [
      { productId: xBurgerProduct.id, ingredientId: pao.id, quantityUsed: '1' },
      { productId: xBurgerProduct.id, ingredientId: hamburguer.id, quantityUsed: '1' },
      { productId: xBurgerProduct.id, ingredientId: queijo.id, quantityUsed: '2' },
      { productId: xBurgerProduct.id, ingredientId: alface.id, quantityUsed: '3' },
      { productId: xBurgerProduct.id, ingredientId: tomate.id, quantityUsed: '2' },
    ];
    
    for (const item of xBurgerRecipe) {
      await db.insert(recipeItems).values({ ...item, id: nanoid() });
    }
    console.log(`  ✓ X-Burger recipe created`);
    
    console.log('✅ Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();
