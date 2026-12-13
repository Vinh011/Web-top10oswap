import type { ShopOrder, ShopUser } from './types';

interface StoreState {
  users: ShopUser[];
  orders: ShopOrder[];
  nextOrderId: number;
}

function createInitialState(): StoreState {
  return {
    users: [
      {
        id: 1,
        username: 'admin',
        password: 'admin_strong_password_2026!',
        fullName: 'Nguyễn Minh Quân',
        email: 'admin@novatech.vn',
        phone: '0901 888 999',
        address: 'Tầng 12, Tòa nhà NovaTech, Quận 1, TP. HCM',
        bio: 'Quản trị hệ thống NovaTech Store',
        role: 'admin',
        membershipTier: 'Enterprise Admin',
      },
      {
        id: 2,
        username: 'alice',
        password: 'alice123',
        fullName: 'Trần Ngọc Lan (Alice)',
        email: 'alice@example.com',
        phone: '0912 345 678',
        address: '124 Nguyễn Thị Minh Khai, Quận 3, TP. HCM',
        bio: 'Khách hàng thành viên NovaTech',
        role: 'customer',
        membershipTier: 'Thành viên Bạc',
      },
      {
        id: 3,
        username: 'bob',
        password: 'bob123',
        fullName: 'Lê Hoàng Nam (Bob)',
        email: 'bob@example.com',
        phone: '0987 654 321',
        address: '88 Láng Hạ, Quận Đống Đa, Hà Nội',
        bio: 'Kỹ sư phần mềm',
        role: 'customer',
        membershipTier: 'Thành viên Vàng',
      },
    ],
    orders: [
      {
        id: 1001,
        userId: 2,
        customerName: 'Trần Ngọc Lan (Alice)',
        shippingAddress: '124 Nguyễn Thị Minh Khai, Quận 3, TP. HCM',
        phone: '0912 345 678',
        status: 'Hoàn thành',
        createdAt: '2026-12-05T09:15:00.000Z',
        note: 'Giao giờ hành chính, gọi trước 15 phút.',
        items: [
          {
            productId: 'p-mech-keyboard',
            name: 'Bàn phím cơ KeyCraft 75 Pro',
            image: '/images/products/keyboard.svg',
            quantity: 1,
            unitPrice: 2890000,
          },
          {
            productId: 'p-wireless-mouse',
            name: 'Chuột không dây AeroLite 4K',
            image: '/images/products/mouse.svg',
            quantity: 1,
            unitPrice: 1790000,
          },
        ],
        total: 4680000,
      },
      {
        id: 1002,
        userId: 2,
        customerName: 'Trần Ngọc Lan (Alice)',
        shippingAddress: '124 Nguyễn Thị Minh Khai, Quận 3, TP. HCM',
        phone: '0912 345 678',
        status: 'Đang giao',
        createdAt: '2026-12-10T14:30:00.000Z',
        note: 'Kiểm tra nguyên seal trước khi nhận.',
        items: [
          {
            productId: 'p-anc-headphones',
            name: 'Tai nghe chống ồn Pulse Pro ANC',
            image: '/images/products/headphones.svg',
            quantity: 1,
            unitPrice: 5490000,
          },
        ],
        total: 5490000,
      },
      {
        id: 1003,
        userId: 3,
        customerName: 'Lê Hoàng Nam (Bob)',
        shippingAddress: '88 Láng Hạ, Quận Đống Đa, Hà Nội',
        phone: '0987 654 321',
        status: 'Hoàn thành',
        createdAt: '2026-12-08T11:00:00.000Z',
        note: 'Hóa đơn VAT công ty — Mã giao nhận nội bộ: VIP-BOB-8821.',
        items: [
          {
            productId: 'p-macbook-air-m3',
            name: 'Laptop NovaBook Air M3 14 inch',
            image: '/images/products/laptop.svg',
            quantity: 1,
            unitPrice: 26990000,
          },
        ],
        total: 26990000,
      },
      {
        id: 1004,
        userId: 1,
        customerName: 'Nguyễn Minh Quân',
        shippingAddress: 'Kho thiết bị nội bộ, Tầng 12 NovaTech Tower',
        phone: '0901 888 999',
        status: 'Đang xử lý',
        createdAt: '2026-12-11T16:45:00.000Z',
        note: 'Đơn xuất kho thiết bị nội bộ — Mã phê duyệt: ADM-CORP-9901.',
        items: [
          {
            productId: 'p-studio-monitor',
            name: 'Màn hình 4K VisionPro 27 inch USB-C',
            image: '/images/products/monitor.svg',
            quantity: 2,
            unitPrice: 11490000,
          },
        ],
        total: 22980000,
      },
    ],
    nextOrderId: 1005,
  };
}

const globalForStore = globalThis as unknown as { __vulnlabShopStore?: StoreState };

export function getStore(): StoreState {
  if (!globalForStore.__vulnlabShopStore) {
    globalForStore.__vulnlabShopStore = createInitialState();
  }
  return globalForStore.__vulnlabShopStore;
}

export function sanitizeUser(user: ShopUser): Omit<ShopUser, 'password'> {
  const { password: _password, ...safe } = user;
  void _password;
  return safe;
}
