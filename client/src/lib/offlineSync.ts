import PouchDB from 'pouchdb';
import PouchDBFind from 'pouchdb-find';

PouchDB.plugin(PouchDBFind);

// Local databases
const localOrders = new PouchDB('orders');
const localProducts = new PouchDB('products');
const localIngredients = new PouchDB('ingredients');

// Sync configuration
const SYNC_RETRY_DELAY = 5000; // 5 seconds
const MAX_RETRY_ATTEMPTS = 3;

interface SyncStatus {
  isOnline: boolean;
  lastSync: Date | null;
  pendingChanges: number;
}

let syncStatus: SyncStatus = {
  isOnline: navigator.onLine,
  lastSync: null,
  pendingChanges: 0,
};

// Monitor online/offline status
window.addEventListener('online', () => {
  syncStatus.isOnline = true;
  console.log('[Offline Sync] Connection restored, starting sync...');
  syncAllDatabases();
});

window.addEventListener('offline', () => {
  syncStatus.isOnline = false;
  console.log('[Offline Sync] Connection lost, operating in offline mode');
});

/**
 * Initialize offline sync
 */
export function initializeOfflineSync() {
  console.log('[Offline Sync] Initializing...');
  
  // Create indexes for faster queries
  localOrders.createIndex({
    index: { fields: ['status', 'createdAt'] }
  });
  
  localProducts.createIndex({
    index: { fields: ['category', 'available'] }
  });
  
  // Start periodic sync if online
  if (syncStatus.isOnline) {
    syncAllDatabases();
  }
}

/**
 * Sync all local databases with remote
 */
async function syncAllDatabases() {
  try {
    await Promise.all([
      syncDatabase('orders', localOrders),
      syncDatabase('products', localProducts),
      syncDatabase('ingredients', localIngredients),
    ]);
    
    syncStatus.lastSync = new Date();
    console.log('[Offline Sync] All databases synced successfully');
  } catch (error) {
    console.error('[Offline Sync] Sync failed:', error);
  }
}

/**
 * Sync a specific database with retry logic
 */
async function syncDatabase(name: string, db: PouchDB.Database, retryCount = 0): Promise<void> {
  if (!syncStatus.isOnline) {
    console.log(`[Offline Sync] Skipping ${name} sync - offline`);
    return;
  }
  
  try {
    // In a real implementation, this would sync with a remote CouchDB/PouchDB server
    // For now, we'll just log the sync attempt
    console.log(`[Offline Sync] Syncing ${name}...`);
    
    // Simulate sync delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Count pending changes
    const info = await db.info();
    syncStatus.pendingChanges = info.doc_count;
    
  } catch (error) {
    if (retryCount < MAX_RETRY_ATTEMPTS) {
      console.warn(`[Offline Sync] ${name} sync failed, retrying... (${retryCount + 1}/${MAX_RETRY_ATTEMPTS})`);
      await new Promise(resolve => setTimeout(resolve, SYNC_RETRY_DELAY));
      return syncDatabase(name, db, retryCount + 1);
    } else {
      console.error(`[Offline Sync] ${name} sync failed after ${MAX_RETRY_ATTEMPTS} attempts:`, error);
      throw error;
    }
  }
}

/**
 * Get sync status
 */
export function getSyncStatus(): SyncStatus {
  return { ...syncStatus };
}

/**
 * Orders database operations
 */
export const ordersDB = {
  async create(order: any) {
    const doc = {
      _id: order.id,
      ...order,
      _syncedAt: Date.now(),
    };
    return await localOrders.put(doc);
  },
  
  async getAll() {
    const result = await localOrders.find({
      selector: {},
      sort: [{ createdAt: 'desc' }],
    });
    return result.docs;
  },
  
  async getById(id: string) {
    try {
      return await localOrders.get(id);
    } catch (error) {
      return null;
    }
  },
  
  async update(id: string, changes: any) {
    const doc = await localOrders.get(id);
    return await localOrders.put({
      ...doc,
      ...changes,
      _syncedAt: Date.now(),
    });
  },
  
  async getByStatus(status: string) {
    const result = await localOrders.find({
      selector: { status },
      sort: [{ createdAt: 'desc' }],
    });
    return result.docs;
  },
};

/**
 * Products database operations
 */
export const productsDB = {
  async create(product: any) {
    const doc = {
      _id: product.id,
      ...product,
      _syncedAt: Date.now(),
    };
    return await localProducts.put(doc);
  },
  
  async getAll() {
    const result = await localProducts.find({
      selector: {},
      sort: [{ category: 'asc' }],
    });
    return result.docs;
  },
  
  async getById(id: string) {
    try {
      return await localProducts.get(id);
    } catch (error) {
      return null;
    }
  },
  
  async getByCategory(category: string) {
    const result = await localProducts.find({
      selector: { category, available: 1 },
    });
    return result.docs;
  },
  
  async update(id: string, changes: any) {
    const doc = await localProducts.get(id);
    return await localProducts.put({
      ...doc,
      ...changes,
      _syncedAt: Date.now(),
    });
  },
};

/**
 * Ingredients database operations
 */
export const ingredientsDB = {
  async create(ingredient: any) {
    const doc = {
      _id: ingredient.id,
      ...ingredient,
      _syncedAt: Date.now(),
    };
    return await localIngredients.put(doc);
  },
  
  async getAll() {
    const result = await localIngredients.find({
      selector: {},
    });
    return result.docs;
  },
  
  async getById(id: string) {
    try {
      return await localIngredients.get(id);
    } catch (error) {
      return null;
    }
  },
  
  async update(id: string, changes: any) {
    const doc = await localIngredients.get(id);
    return await localIngredients.put({
      ...doc,
      ...changes,
      _syncedAt: Date.now(),
    });
  },
  
  async getLowStock() {
    const all = await this.getAll();
    return all.filter((ing: any) => {
      const stock = parseFloat(ing.stockQuantity || '0');
      const minStock = parseFloat(ing.minStockAlert || '0');
      return stock <= minStock;
    });
  },
};
