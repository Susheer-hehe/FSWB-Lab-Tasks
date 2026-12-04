import { BodyValidationPipe, productBody } from '../request-flow/body-validation.pipe';
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // GET /api/products
  // GET /api/products?category=kitchen
  @Get()
  findAll(@Query('category') category?: string) {
    return this.productsService.findAll(category);
  }

  // GET /api/products/categories
  @Get('categories')
  findCategories() {
    return this.productsService.findCategories();
  }

  // GET /api/products/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.findOne(id);
  }

  // POST /api/products
  @Post()
  create(@Body(new BodyValidationPipe(productBody)) dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  // PATCH /api/products/:id
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new BodyValidationPipe(productBody, true)) dto: Partial<CreateProductDto>,
  ) {
    return this.productsService.update(id, dto);
  }

  // DELETE /api/products/:id
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.remove(id);
  }
}
