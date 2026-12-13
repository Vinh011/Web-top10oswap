export type UserRole = 'customer' | 'admin';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: 'Laptop' | 'Âm thanh' | 'Phụ kiện' | 'Đồng hồ';
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  badge?: string;
  image: string;
  shortDesc: string;
  description: string;
  specs: Record<string, string>;
}

export interface ShopUser {
  id: number;
  username: string;
  password: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  role: UserRole;
  membershipTier: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
}

export interface ShopOrder {
  id: number;
  userId: number;
  customerName: string;
  shippingAddress: string;
  phone: string;
  status: 'Đang xử lý' | 'Đang giao' | 'Hoàn thành';
  createdAt: string;
  note: string;
  items: OrderItem[];
  total: number;
}

export interface SessionPayload {
  sub: number;
  username: string;
  role: UserRole;
}
