import { Injectable, NotFoundException } from '@nestjs/common';
import { Order } from './interfaces/order.interface';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  private orders: Order[] = [];
  private nextId = 1;

  findAll(): Order[] {
    return this.orders;
  }

  findByUser(userId: number): Order[] {
    return this.orders.filter((o) => o.userId === userId);
  }

  findOne(id: number): Order {
    const order = this.orders.find((o) => o.id === id);
    if (!order) throw new NotFoundException(`Order #${id} not found`);
    return order;
  }

  create(dto: CreateOrderDto): Order {
    const order: Order = {
      id: this.nextId++,
      userId: dto.userId,
      products: dto.products,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
    };
    this.orders.push(order);
    return order;
  }

  updateStatus(id: number, status: Order['status']): Order {
    const order = this.findOne(id);
    const valid = ['pending', 'processing', 'shipped', 'delivered'];
    if (!valid.includes(status)) {
      throw new NotFoundException(`Invalid status '${status}'`);
    }
    order.status = status;
    return order;
  }
}
