import { Injectable, NotFoundException } from '@nestjs/common';
import { Cart } from './interfaces/cart.interface';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  private carts: Map<number, Cart> = new Map();

  getCart(userId: number): Cart {
    if (!this.carts.has(userId)) {
      return { userId, items: [], updatedAt: new Date().toISOString() };
    }
    return this.carts.get(userId);
  }

  addItem(dto: AddToCartDto): Cart {
    const cart = this.getCart(dto.userId);
    const existing = cart.items.find((i) => i.productId === dto.productId);
    if (existing) {
      existing.quantity += dto.quantity;
    } else {
      cart.items.push({ productId: dto.productId, quantity: dto.quantity });
    }
    cart.updatedAt = new Date().toISOString();
    this.carts.set(dto.userId, cart);
    return cart;
  }

  removeItem(userId: number, productId: number): Cart {
    const cart = this.getCart(userId);
    const before = cart.items.length;
    cart.items = cart.items.filter((i) => i.productId !== productId);
    if (cart.items.length === before) {
      throw new NotFoundException(`Product #${productId} not found in cart`);
    }
    cart.updatedAt = new Date().toISOString();
    this.carts.set(userId, cart);
    return cart;
  }

  clearCart(userId: number): { message: string } {
    this.carts.delete(userId);
    return { message: `Cart for user #${userId} cleared` };
  }
}
