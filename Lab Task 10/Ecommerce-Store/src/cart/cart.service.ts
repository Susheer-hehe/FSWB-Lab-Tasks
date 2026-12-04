import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { Cart, CartItem } from './interfaces/cart.interface';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(private readonly db: DatabaseService) {}

  async getCart(userId: number, client: Pick<DatabaseService, 'query'> = this.db): Promise<Cart> {
    const { rows } = await client.query<{ items: CartItem[]; updatedAt: Date }>(
      `SELECT updated_at AS "updatedAt", COALESCE((
         SELECT jsonb_agg(jsonb_build_object('productId', product_id, 'quantity', quantity) ORDER BY product_id)
         FROM cart_items WHERE user_id = carts.user_id
       ), '[]'::jsonb) AS items FROM carts WHERE user_id = $1::bigint`, [userId],
    );
    const cart = rows[0];
    return {
      userId,
      items: cart?.items ?? [],
      updatedAt: (cart?.updatedAt ?? new Date()).toISOString(),
    };
  }

  private async lockOwner(client: PoolClient, userId: number) {
    const result = await client.query('SELECT id FROM users WHERE id = $1::bigint FOR UPDATE', [userId]);
    if (!result.rowCount) throw new NotFoundException(`User #${userId} not found`);
  }

  async addItem({ userId, productId, quantity }: AddToCartDto): Promise<Cart> {
    try {
      return await this.db.transaction(async (client) => {
        await this.lockOwner(client, userId);
        const product = await client.query('SELECT id FROM products WHERE id = $1::bigint FOR KEY SHARE', [productId]);
        if (!product.rowCount) throw new NotFoundException(`Product #${productId} not found`);

        await client.query(
          `INSERT INTO carts (user_id) VALUES ($1)
           ON CONFLICT (user_id) DO UPDATE SET updated_at = now()`, [userId],
        );
        await client.query(
          `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
           ON CONFLICT (user_id, product_id)
           DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`, [userId, productId, quantity],
        );
        return this.getCart(userId, client);
      });
    } catch (error) {
      if (error.code === '23514') throw new BadRequestException('Cart quantity is too large');
      throw error;
    }
  }

  async updateItem(userId: number, productId: number, quantity: number): Promise<Cart> {
    return this.db.transaction(async (client) => {
      await this.lockOwner(client, userId);
      const { rowCount } = await client.query(
        'UPDATE cart_items SET quantity = $3 WHERE user_id = $1::bigint AND product_id = $2::bigint',
        [userId, productId, quantity],
      );
      if (!rowCount) throw new NotFoundException(`Product #${productId} not found in cart`);
      await client.query('UPDATE carts SET updated_at = now() WHERE user_id = $1', [userId]);
      return this.getCart(userId, client);
    });
  }

  async removeItem(userId: number, productId: number): Promise<Cart> {
    return this.db.transaction(async (client) => {
      await this.lockOwner(client, userId);
      const { rowCount } = await client.query(
        'DELETE FROM cart_items WHERE user_id = $1::bigint AND product_id = $2::bigint',
        [userId, productId],
      );
      if (!rowCount) throw new NotFoundException(`Product #${productId} not found in cart`);
      await client.query('UPDATE carts SET updated_at = now() WHERE user_id = $1', [userId]);
      return this.getCart(userId, client);
    });
  }

  async clearCart(userId: number): Promise<{ message: string }> {
    await this.db.transaction(async (client) => {
      await client.query('SELECT id FROM users WHERE id = $1::bigint FOR UPDATE', [userId]);
      await client.query('DELETE FROM carts WHERE user_id = $1::bigint', [userId]);
    });
    return { message: `Cart for user #${userId} cleared` };
  }

  async takeItems(client: PoolClient, userId: number): Promise<CartItem[]> {
    await this.lockOwner(client, userId);
    const { rows } = await client.query<CartItem>(
      `DELETE FROM cart_items WHERE user_id = $1
       RETURNING product_id AS "productId", quantity::double precision AS quantity`, [userId],
    );
    await client.query('DELETE FROM carts WHERE user_id = $1', [userId]);
    return rows.sort((a, b) => a.productId - b.productId);
  }
}
