import { BodyValidationPipe, checkoutBody, orderBody, orderStatusBody } from '../request-flow/body-validation.pipe';
import { Order } from './interfaces/order.interface';
import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // GET /api/orders
  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  // GET /api/orders/user/:userId
  @Get('user/:userId')
  findByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.ordersService.findByUser(userId);
  }

  // GET /api/orders/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  // POST /api/orders
  // Body: { userId, products: [{ productId, quantity }] }
  @Post()
  create(@Body(new BodyValidationPipe(orderBody)) dto: CreateOrderDto) {
    return this.ordersService.create(dto);
  }

  @Post('checkout')
  checkout(@Body(new BodyValidationPipe(checkoutBody)) body: Pick<CreateOrderDto, 'userId'>) {
    return this.ordersService.checkout(body.userId);
  }

  // PATCH /api/orders/:id/status
  // Body: { status: "pending" | "processing" | "shipped" | "delivered" }
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body(new BodyValidationPipe(orderStatusBody)) body: Pick<Order, 'status'>,
  ) {
    return this.ordersService.updateStatus(id, body.status);
  }
}
