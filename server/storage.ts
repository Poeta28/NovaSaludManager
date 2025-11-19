import {
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type Sale,
  type InsertSale,
  type SaleItem,
  type InsertSaleItem,
  type ProductWithCategory,
  type SaleWithItems,
  type LowStockAlert,
  type ExpirationAlert,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: InsertCategory): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Products
  getProducts(): Promise<ProductWithCategory[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: InsertProduct): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  updateProductStock(id: string, quantity: number): Promise<void>;

  // Sales
  getSales(): Promise<SaleWithItems[]>;
  getSale(id: string): Promise<Sale | undefined>;
  createSale(sale: InsertSale, items: InsertSaleItem[]): Promise<Sale>;

  // Alerts
  getLowStockAlerts(): Promise<LowStockAlert[]>;
  getExpirationAlerts(): Promise<ExpirationAlert[]>;

  // Reports
  getTopSellingProducts(limit?: number): Promise<Array<{
    id: string;
    name: string;
    quantity: number;
    revenue: number;
  }>>;
  getSalesReport(startDate?: Date, endDate?: Date): Promise<{
    totalSales: number;
    totalRevenue: number;
    averageTicket: number;
  }>;
  getInventoryValue(): Promise<number>;
}

export class MemStorage implements IStorage {
  private categories: Map<string, Category>;
  private products: Map<string, Product>;
  private sales: Map<string, Sale>;
  private saleItems: Map<string, SaleItem>;

  constructor() {
    this.categories = new Map();
    this.products = new Map();
    this.sales = new Map();
    this.saleItems = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const categories = [
      { name: "Medicamentos", description: "Productos farmacéuticos de prescripción y venta libre" },
      { name: "Cuidado Personal", description: "Productos de higiene y cuidado personal" },
      { name: "Vitaminas y Suplementos", description: "Suplementos nutricionales y vitaminas" },
      { name: "Primeros Auxilios", description: "Productos para primeros auxilios y emergencias" },
    ];

    categories.forEach(cat => {
      const id = randomUUID();
      this.categories.set(id, { id, ...cat });
    });

    // Seed some sample products
    const categoryIds = Array.from(this.categories.keys());
    const sampleProducts = [
      {
        name: "Paracetamol 500mg",
        categoryId: categoryIds[0],
        price: "5.50",
        stock: 150,
        minStock: 50,
        presentation: "Caja x 20 tabletas",
        code: "MED-001",
        expirationDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      },
      {
        name: "Ibuprofeno 400mg",
        categoryId: categoryIds[0],
        price: "8.00",
        stock: 80,
        minStock: 40,
        presentation: "Caja x 10 cápsulas",
        code: "MED-002",
        expirationDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
      },
      {
        name: "Alcohol en Gel 250ml",
        categoryId: categoryIds[1],
        price: "12.00",
        stock: 45,
        minStock: 50,
        presentation: "Frasco x 250ml",
        code: "CP-001",
        expirationDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      },
      {
        name: "Vitamina C 1000mg",
        categoryId: categoryIds[2],
        price: "25.00",
        stock: 5,
        minStock: 20,
        presentation: "Frasco x 60 tabletas",
        code: "VIT-001",
        expirationDate: new Date(Date.now() + 200 * 24 * 60 * 60 * 1000),
      },
      {
        name: "Vendas Elásticas",
        categoryId: categoryIds[3],
        price: "6.50",
        stock: 30,
        minStock: 15,
        presentation: "Unidad 10cm x 4.5m",
        code: "PA-001",
        expirationDate: null,
      },
    ];

    sampleProducts.forEach(product => {
      const id = randomUUID();
      this.products.set(id, { id, ...product });
    });
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { id, ...insertCategory };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, insertCategory: InsertCategory): Promise<Category | undefined> {
    const existing = this.categories.get(id);
    if (!existing) return undefined;

    const updated: Category = { id, ...insertCategory };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Products
  async getProducts(): Promise<ProductWithCategory[]> {
    const products = Array.from(this.products.values());
    return products.map(product => {
      const category = this.categories.get(product.categoryId);
      return {
        ...product,
        category: category || { id: product.categoryId, name: "Unknown", description: null },
      };
    });
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { id, ...insertProduct };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, insertProduct: InsertProduct): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;

    const updated: Product = { id, ...insertProduct };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  async updateProductStock(id: string, quantity: number): Promise<void> {
    const product = this.products.get(id);
    if (product) {
      product.stock = Math.max(0, product.stock - quantity);
      this.products.set(id, product);
    }
  }

  // Sales
  async getSales(): Promise<SaleWithItems[]> {
    const sales = Array.from(this.sales.values());
    return sales.map(sale => {
      const items = Array.from(this.saleItems.values()).filter(item => item.saleId === sale.id);
      return { ...sale, items };
    });
  }

  async getSale(id: string): Promise<Sale | undefined> {
    return this.sales.get(id);
  }

  async createSale(insertSale: InsertSale, items: InsertSaleItem[]): Promise<Sale> {
    const saleId = randomUUID();
    const sale: Sale = {
      id: saleId,
      total: insertSale.total,
      createdAt: new Date(),
    };
    this.sales.set(saleId, sale);

    // Create sale items and update product stock
    for (const item of items) {
      const itemId = randomUUID();
      const saleItem: SaleItem = {
        id: itemId,
        saleId,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      };
      this.saleItems.set(itemId, saleItem);

      // Update product stock
      await this.updateProductStock(item.productId, item.quantity);
    }

    return sale;
  }

  // Alerts
  async getLowStockAlerts(): Promise<LowStockAlert[]> {
    const products = await this.getProducts();
    return products
      .filter(product => product.stock <= product.minStock)
      .map(product => ({
        id: product.id,
        productName: product.name,
        currentStock: product.stock,
        minStock: product.minStock,
        category: product.category.name,
      }));
  }

  async getExpirationAlerts(): Promise<ExpirationAlert[]> {
    const products = await this.getProducts();
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    return products
      .filter(product => {
        if (!product.expirationDate) return false;
        const expirationDate = new Date(product.expirationDate);
        return expirationDate <= thirtyDaysFromNow;
      })
      .map(product => {
        const expirationDate = new Date(product.expirationDate!);
        const daysUntilExpiration = Math.floor(
          (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        return {
          id: product.id,
          productName: product.name,
          expirationDate,
          daysUntilExpiration,
          category: product.category.name,
        };
      })
      .sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration);
  }

  // Reports
  async getTopSellingProducts(limit: number = 10): Promise<Array<{
    id: string;
    name: string;
    quantity: number;
    revenue: number;
  }>> {
    const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
    
    const allSaleItems = Array.from(this.saleItems.values());
    allSaleItems.forEach(item => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = {
          name: item.productName,
          quantity: 0,
          revenue: 0,
        };
      }
      productSales[item.productId].quantity += item.quantity;
      productSales[item.productId].revenue += parseFloat(item.subtotal);
    });

    return Object.entries(productSales)
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit);
  }

  async getSalesReport(startDate?: Date, endDate?: Date): Promise<{
    totalSales: number;
    totalRevenue: number;
    averageTicket: number;
  }> {
    let sales = Array.from(this.sales.values());
    
    if (startDate || endDate) {
      sales = sales.filter(sale => {
        const saleDate = new Date(sale.createdAt);
        if (startDate && saleDate < startDate) return false;
        if (endDate && saleDate > endDate) return false;
        return true;
      });
    }

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
    const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;

    return {
      totalSales,
      totalRevenue,
      averageTicket,
    };
  }

  async getInventoryValue(): Promise<number> {
    const products = Array.from(this.products.values());
    return products.reduce((sum, product) => {
      return sum + (parseFloat(product.price) * product.stock);
    }, 0);
  }
}

export const storage = new MemStorage();
