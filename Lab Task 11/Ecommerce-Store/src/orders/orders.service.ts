import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { CartService } from '../cart/cart.service';
import { DatabaseService } from '../database/database.service';
import { Order } from './interfaces/order.interface';
import { CreateOrderDto } from './dto/create-order.dto';

const orderColumns = 'id, user_id AS "userId", products, date::text AS date, status';

@Injectable()
export class OrdersService {
  constructor(private readonly db: DatabaseService, private readonly cart: CartService) {}

  async findAll(): Promise<Order[]> {
    const { rows } = await this.db.query<Order>(`SELECT ${orderColumns} FROM orders ORDER BY id`);
    return rows;
  }

  async findByUser(userId: number): Promise<Order[]> {
    const { rows } = await this.db.query<Order>(
      `SELECT ${orderColumns} FROM orders WHERE user_id = $1::bigint ORDER BY id`, [userId],
    );
    return rows;
  }

  async findOne(id: number): Promise<Order> {
    const { rows } = await this.db.query<Order>(
      `SELECT ${orderColumns} FROM orders WHERE id = $1::bigint`, [id],
    );
    if (!rows.length) throw new NotFoundException(`Order #${id} not found`);
    return rows[0];
  }

  async create({ userId, products }: CreateOrderDto): Promise<Order> {
    const items = products.map(({ productId, quantity }) => ({ productId, quantity }));
    return this.db.transaction(async (client) => {
      const user = await client.query('SELECT id FROM users WHERE id = $1::bigint FOR KEY SHARE', [userId]);
      if (!user.rowCount) throw new NotFoundException(`User #${userId} not found`);

      const productIds = [...new Set(items.map((item) => item.productId))];
      const { rows } = await client.query<{ id: number }>(
        'SELECT id FROM products WHERE id = ANY($1::bigint[]) FOR KEY SHARE', [productIds],
      );
      const available = new Set(rows.map((row) => row.id));
      const missing = productIds.find((id) => !available.has(id));
      if (missing !== undefined) throw new NotFoundException(`Product #${missing} not found`);
      return this.insert(client, userId, items);
    });
  }

  async checkout(userId: number): Promise<Order> {
    return this.db.transaction(async (client) => {
      const items = await this.cart.takeItems(client, userId);
      if (!items.length) throw new BadRequestException('Cart is empty');
      return this.insert(client, userId, items);
    });
  }

  private async insert(client: PoolClient, userId: number, products: Order['products']): Promise<Order> {
    const { rows } = await client.query<Order>(
      `INSERT INTO orders (user_id, products) VALUES ($1, $2) RETURNING ${orderColumns}`,
      [userId, JSON.stringify(products)],
    );
    return rows[0];
  }

  async updateStatus(id: number, status: Order['status']): Promise<Order> {
    const { rows } = await this.db.query<Order>(
      `UPDATE orders SET status = $2 WHERE id = $1::bigint RETURNING ${orderColumns}`, [id, status],
    );
    if (!rows.length) throw new NotFoundException(`Order #${id} not found`);
    return rows[0];
  }
}
