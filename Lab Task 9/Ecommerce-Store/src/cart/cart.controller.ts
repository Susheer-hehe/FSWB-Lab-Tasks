import { BodyValidationPipe, cartBody } from '../request-flow/body-validation.pipe';
import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // GET /api/cart/:userId
  @Get(':userId')
  getCart(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.getCart(userId);
  }

  // POST /api/cart
  // Body: { userId, productId, quantity }
  @Post()
  addItem(@Body(new BodyValidationPipe(cartBody)) dto: AddToCartDto) {
    return this.cartService.addItem(dto);
  }

  // DELETE /api/cart/:userId/item/:productId
  @Delete(':userId/item/:productId')
  removeItem(
    @Param('userId', ParseIntPipe) userId: number,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.cartService.removeItem(userId, productId);
  }

  // DELETE /api/cart/:userId
  @Delete(':userId')
  clearCart(@Param('userId', ParseIntPipe) userId: number) {
    return this.cartService.clearCart(userId);
  }
}
