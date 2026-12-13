import { ImageResponse } from 'next/og';
import { getProductBySlug } from '@/lib/shop/products';

export const alt = 'Sản phẩm tại NovaTech Store';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  const title = product?.name || 'NovaTech Store';
  const category = product?.category || 'Công nghệ';
  const price = product
    ? `${new Intl.NumberFormat('vi-VN').format(product.price)} VND`
    : 'Giá ưu đãi';
  const desc = product?.shortDesc || 'Thiết bị công nghệ chính hãng tại NovaTech Store.';
  const rating = product
    ? `Đánh giá ${product.rating}/5 (${product.reviewCount} lượt)`
    : 'Chính hãng 100%';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px 72px',
          background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 55%, #e0e7ff 100%)',
          color: '#0f172a',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: '#4f46e5',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              N
            </div>
            <span style={{ fontSize: 26, fontWeight: 800 }}>NovaTech Store</span>
          </div>

          <span
            style={{
              background: '#4f46e5',
              color: '#ffffff',
              padding: '10px 24px',
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {category}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 980 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 54,
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#0f172a',
            }}
          >
            {title}
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#475569', lineHeight: 1.4 }}>
            {desc}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #cbd5e1',
            paddingTop: 28,
          }}
        >
          <div style={{ display: 'flex', fontSize: 44, fontWeight: 800, color: '#4f46e5' }}>
            {price}
          </div>
          <div style={{ display: 'flex', fontSize: 22, fontWeight: 600, color: '#334155' }}>
            {rating}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
