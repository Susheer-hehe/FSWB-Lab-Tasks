export interface OrderItem {
  productId: number;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  products: OrderItem[];
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
}
