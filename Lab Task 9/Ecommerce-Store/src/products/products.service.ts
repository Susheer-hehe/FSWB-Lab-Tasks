import { Injectable, NotFoundException } from '@nestjs/common';
import { Product } from './interfaces/product.interface';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 1,
      title: 'Premium Cast Iron Pan',
      price: 49.99,
      description: 'Heavy-duty cast iron skillet perfect for all stovetops and oven use.',
      category: 'kitchen',
      image: 'https://placehold.co/300?text=CastIron',
      rating: { rate: 4.5, count: 120 },
    },
    {
      id: 2,
      title: 'Linen Table Runner',
      price: 24.99,
      description: 'Natural linen runner that adds warmth to any dining table.',
      category: 'linens',
      image: 'https://placehold.co/300?text=Linen',
      rating: { rate: 4.2, count: 85 },
    },
    {
      id: 3,
      title: 'Soy Wax Candle – Cedar & Pine',
      price: 14.99,
      description: 'Hand-poured soy wax candle with a cedar and pine scent. Burns 50+ hours.',
      category: 'candles',
      image: 'https://placehold.co/300?text=Candle',
      rating: { rate: 4.8, count: 200 },
    },
    {
      id: 4,
      title: 'Stoneware Mug Set (4pc)',
      price: 34.99,
      description: 'Set of 4 handmade stoneware mugs, dishwasher safe.',
      category: 'kitchen',
      image: 'https://placehold.co/300?text=Mugs',
      rating: { rate: 4.6, count: 95 },
    },
    {
      id: 5,
      title: 'Merino Wool Throw Blanket',
      price: 59.99,
      description: 'Soft merino wool throw blanket, perfect for cooler evenings.',
      category: 'linens',
      image: 'https://placehold.co/300?text=Blanket',
      rating: { rate: 4.7, count: 150 },
    },
    {
      id: 6,
      title: 'Ceramic Serving Bowl',
      price: 29.99,
      description: 'Large hand-thrown ceramic serving bowl, food-safe glaze.',
      category: 'kitchen',
      image: 'https://placehold.co/300?text=Bowl',
      rating: { rate: 4.3, count: 60 },
    },
  ];

  private nextId = 7;

  findAll(category?: string): Product[] {
    if (category) {
      return this.products.filter((p) => p.category === category);
    }
    return this.products;
  }

  findOne(id: number): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException(`Product #${id} not found`);
    return product;
  }

  findCategories(): string[] {
    return [...new Set(this.products.map((p) => p.category))];
  }

  create(dto: CreateProductDto): Product {
    const product: Product = {
      id: this.nextId++,
      ...dto,
      rating: { rate: 0, count: 0 },
    };
    this.products.push(product);
    return product;
  }

  update(id: number, dto: Partial<CreateProductDto>): Product {
    const product = this.findOne(id);
    Object.assign(product, dto);
    return product;
  }

  remove(id: number): { message: string } {
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) throw new NotFoundException(`Product #${id} not found`);
    this.products.splice(index, 1);
    return { message: `Product #${id} deleted successfully` };
  }
}
