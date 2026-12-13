import type { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'p-macbook-air-m3',
    slug: 'laptop-nova-air-m3-14',
    name: 'Laptop NovaBook Air M3 14 inch',
    category: 'Laptop',
    price: 26990000,
    originalPrice: 29990000,
    rating: 4.9,
    reviewCount: 128,
    stock: 14,
    badge: 'Bán chạy',
    image: '/images/products/laptop.svg',
    shortDesc: 'Mỏng nhẹ 1.24kg, RAM 16GB, SSD 512GB, pin 18 giờ cho dân lập trình và văn phòng.',
    description:
      'NovaBook Air M3 14 inch sở hữu vỏ nhôm nguyên khối tinh xảo, màn hình Liquid 2.8K chuẩn màu DCI-P3 100%, hiệu năng mạnh mẽ và hệ thống tản nhiệt yên tĩnh tuyệt đối.',
    specs: {
      CPU: 'Chip 8 nhân thế hệ mới',
      RAM: '16GB LPDDR5X',
      'Ổ cứng': '512GB NVMe Gen4',
      'Màn hình': '14.2" 2.8K 120Hz',
      'Trọng lượng': '1.24 kg',
    },
  },
  {
    id: 'p-anc-headphones',
    slug: 'tai-nghe-chong-on-pulse-pro',
    name: 'Tai nghe chống ồn Pulse Pro ANC',
    category: 'Âm thanh',
    price: 5490000,
    originalPrice: 6290000,
    rating: 4.8,
    reviewCount: 94,
    stock: 27,
    badge: 'Giảm 13%',
    image: '/images/products/headphones.svg',
    shortDesc: 'Chống ồn chủ động 48dB, âm thanh Hi-Res LDAC, thời lượng pin 45 giờ liên tục.',
    description:
      'Pulse Pro ANC mang đến không gian âm nhạc tĩnh lặng với công nghệ chống ồn thích ứng 6 micro, đệm tai da protein mềm mại và hỗ trợ kết nối đa điểm cùng lúc 2 thiết bị.',
    specs: {
      'Chống ồn': 'Adaptive ANC 48dB',
      Driver: '40mm Titanium Dynamic',
      'Kết nối': 'Bluetooth 5.4 / USB-C',
      'Thời lượng pin': '45 giờ (tắt ANC)',
      'Trọng lượng': '252 g',
    },
  },
  {
    id: 'p-mech-keyboard',
    slug: 'ban-phim-co-keycraft-75-pro',
    name: 'Bàn phím cơ KeyCraft 75 Pro',
    category: 'Phụ kiện',
    price: 2890000,
    originalPrice: 3390000,
    rating: 4.9,
    reviewCount: 215,
    stock: 32,
    badge: 'Mới về',
    image: '/images/products/keyboard.svg',
    shortDesc: 'Layout 75% CNC nhôm, Gasket Mount, Hot-swap 3 mode (USB-C / 2.4GHz / Bluetooth).',
    description:
      'KeyCraft 75 Pro được gia công từ khối nhôm 6063 CNC, trang bị sẵn foam tiêu âm 5 lớp, switch linear pre-lubed mượt mà và núm xoay âm lượng kim loại tiện lợi.',
    specs: {
      Layout: '75% (81 phím + núm xoay)',
      Case: 'Nhôm CNC Anodized',
      'Kết nối': '3 Mode (Wired / 2.4G / BT 5.1)',
      Pin: '4000 mAh',
      Keycap: 'PBT Double-shot Cherry',
    },
  },
  {
    id: 'p-smartwatch',
    slug: 'dong-ho-thong-minh-chrono-s2',
    name: 'Đồng hồ thông minh Chrono S2 Titanium',
    category: 'Đồng hồ',
    price: 7990000,
    originalPrice: 8990000,
    rating: 4.7,
    reviewCount: 63,
    stock: 19,
    image: '/images/products/watch.svg',
    shortDesc: 'Viền Titanium, kính Sapphire, GPS băng tần kép, theo dõi nhịp tim & giấc ngủ 24/7.',
    description:
      'Chrono S2 Titanium được thiết kế cho cả công việc lẫn thể thao cường độ cao với chuẩn kháng nước 5ATM, màn hình AMOLED độ sáng 2000 nits và thời lượng pin lên đến 10 ngày.',
    specs: {
      'Khung viền': 'Hợp kim Titanium cấp 5',
      'Mặt kính': 'Sapphire chống trầy',
      'Màn hình': '1.43" AMOLED 2000 nits',
      'Kháng nước': '5ATM / IP68',
      Pin: 'Tối đa 10 ngày',
    },
  },
  {
    id: 'p-wireless-mouse',
    slug: 'chuot-khong-day-aerolite-4k',
    name: 'Chuột không dây AeroLite 4K',
    category: 'Phụ kiện',
    price: 1790000,
    originalPrice: 2190000,
    rating: 4.8,
    reviewCount: 152,
    stock: 41,
    badge: 'Siêu nhẹ',
    image: '/images/products/mouse.svg',
    shortDesc: 'Trọng lượng chỉ 49g, cảm biến PAW3395 26.000 DPI, Polling Rate 4000Hz.',
    description:
      'AeroLite 4K tối ưu cho cả thiết kế lẫn thi đấu eSports với lớp phủ nhám bám tay, switch quang học bền bỉ 90 triệu lần nhấn và feet PTFE nguyên chất siêu mượt.',
    specs: {
      'Cảm biến': 'PAW3395 (26.000 DPI)',
      'Polling Rate': 'Lên đến 4000Hz',
      'Trọng lượng': '49 g',
      'Kết nối': '2.4GHz / Bluetooth / USB-C',
      Pin: '70 giờ sử dụng',
    },
  },
  {
    id: 'p-studio-monitor',
    slug: 'man-hinh-4k-visionpro-27',
    name: 'Màn hình 4K VisionPro 27 inch USB-C',
    category: 'Laptop',
    price: 11490000,
    originalPrice: 12990000,
    rating: 4.9,
    reviewCount: 77,
    stock: 9,
    badge: 'Đồ họa',
    image: '/images/products/monitor.svg',
    shortDesc: 'Tấm nền IPS Black 4K UHD, chuẩn màu 98% DCI-P3, sạc ngược USB-C PD 90W.',
    description:
      'VisionPro 27 inch giúp góc làm việc gọn gàng chỉ với một sợi cáp USB-C duy nhất truyền hình ảnh 4K, dữ liệu và sạc 90W cho laptop. Cân màu sẵn từ nhà máy với Delta E < 2.',
    specs: {
      'Kích thước': '27 inch IPS Black',
      'Độ phân giải': '3840 × 2160 (4K UHD)',
      'Độ phủ màu': '98% DCI-P3, 100% sRGB',
      'Cổng kết nối': 'USB-C 90W, HDMI 2.1, DP 1.4',
      'Chân đế': 'Xoay dọc 90°, nâng hạ độ cao',
    },
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}
