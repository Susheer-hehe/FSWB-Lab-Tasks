import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Product } from './interfaces/product.interface';
import { CreateProductDto } from './dto/create-product.dto';

const productColumns = 'id, title, price::double precision AS price, description, category, image, rating';

@Injectable()
export class ProductsService {
  constructor(private readonly db: DatabaseService) {}

  async findAll(category?: string): Promise<Product[]> {
    const result = await this.db.query<Product>(
      `SELECT ${productColumns} FROM products WHERE ($1::text IS NULL OR category = $1) ORDER BY id`,
      [category || null],
    );
    return result.rows;
  }

  async findOne(id: number): Promise<Product> {
    const { rows } = await this.db.query<Product>(
      `SELECT ${productColumns} FROM products WHERE id = $1::bigint`, [id],
    );
    if (!rows.length) throw new NotFoundException(`Product #${id} not found`);
    return rows[0];
  }

  async findCategories(): Promise<string[]> {
    const { rows } = await this.db.query<{ category: string }>(
      'SELECT category FROM products GROUP BY category ORDER BY min(id)',
    );
    return rows.map((row) => row.category);
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const { rows } = await this.db.query<Product>(
      `INSERT INTO products (title, price, description, category, image)
       VALUES ($1, $2, $3, $4, $5) RETURNING ${productColumns}`,
      [dto.title, dto.price, dto.description, dto.category, dto.image],
    );
    return rows[0];
  }

  async update(id: number, dto: Partial<CreateProductDto>): Promise<Product> {
    const { rows } = await this.db.query<Product>(
      `UPDATE products SET title = COALESCE($2, title), price = COALESCE($3, price),
         description = COALESCE($4, description), category = COALESCE($5, category),
         image = COALESCE($6, image)
       WHERE id = $1::bigint RETURNING ${productColumns}`,
      [id, dto.title, dto.price, dto.description, dto.category, dto.image],
    );
    if (!rows.length) throw new NotFoundException(`Product #${id} not found`);
    return rows[0];
  }

  async remove(id: number): Promise<{ message: string }> {
    const { rowCount } = await this.db.query('DELETE FROM products WHERE id = $1::bigint', [id]);
    if (!rowCount) throw new NotFoundException(`Product #${id} not found`);
    return { message: `Product #${id} deleted successfully` };
  }
}
