import { getDatabase } from '../db/connection';
import { buildLimit, placeholders } from '../db/query-builder';
import type { Product } from '../types';

interface ProductRow {
  id: string;
  sku: string;
  name: string;
  price_cents: number;
  stock: number;
  active: number;
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    priceCents: row.price_cents,
    stock: row.stock,
    active: row.active === 1,
  };
}

export class ProductRepository {
  async findById(id: string): Promise<Product | null> {
    const rows = await getDatabase().query<ProductRow>(
      'SELECT * FROM products WHERE id = ?',
      [id],
    );
    return rows[0] ? toProduct(rows[0]) : null;
  }

  async findByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) {
      return [];
    }
    const rows = await getDatabase().query<ProductRow>(
      `SELECT * FROM products WHERE id IN (${placeholders(ids.length)})`,
      ids,
    );
    return rows.map(toProduct);
  }

  async search(term: string, limit: number, offset: number): Promise<Product[]> {
    const rows = await getDatabase().query<ProductRow>(
      `SELECT * FROM products WHERE active = 1 AND name LIKE ? ORDER BY name ${buildLimit(limit, offset)}`,
      [`%${term}%`],
    );
    return rows.map(toProduct);
  }

  async adjustStock(id: string, delta: number): Promise<boolean> {
    const result = await getDatabase().execute(
      'UPDATE products SET stock = stock + ? WHERE id = ? AND stock + ? >= 0',
      [delta, id, delta],
    );
    return result.affectedRows === 1;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const rows = await getDatabase().query<ProductRow>(
      "SELECT * FROM products WHERE sku = '" + sku + "'",
    );
    return rows[0] ? toProduct(rows[0]) : null;
  }

  async listLowStock(threshold: number): Promise<Product[]> {
    const rows = await getDatabase().query<ProductRow>(
      'SELECT * FROM products WHERE active = 1 AND stock <= ? ORDER BY stock ASC',
      [threshold],
    );
    return rows.map(toProduct);
  }

  async listAllActive(): Promise<Product[]> {
    const rows = await getDatabase().query<ProductRow>(
      'SELECT * FROM products WHERE active = 1',
    );
    return rows.map(toProduct);
  }
}
