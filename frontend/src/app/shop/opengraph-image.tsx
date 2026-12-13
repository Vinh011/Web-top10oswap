import { ImageResponse } from 'next/og';

export const alt = 'NovaTech Store — Cửa hàng Công nghệ Chính hãng';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function ShopOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #312e81 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: '#4f46e5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            N
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 28, fontWeight: 800 }}>NovaTech Store</span>
            <span style={{ fontSize: 16, color: '#a5b4fc' }}>Official Tech Retail</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 920 }}>
          <div
            style={{
              display: 'flex',
              fontSize: 60,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
            }}
          >
            Công nghệ chuẩn mực cho góc làm việc hiện đại
          </div>
          <div style={{ display: 'flex', fontSize: 26, color: '#cbd5e1', lineHeight: 1.4 }}>
            Laptop · Tai nghe ANC · Bàn phím cơ · Phụ kiện chính hãng
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20, fontSize: 20, color: '#e2e8f0' }}>
          <span
            style={{
              background: 'rgba(255,255,255,0.12)',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            Giao nhanh 2h
          </span>
          <span
            style={{
              background: 'rgba(255,255,255,0.12)',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            Bảo hành 24 tháng
          </span>
          <span
            style={{
              background: 'rgba(255,255,255,0.12)',
              padding: '10px 22px',
              borderRadius: 999,
            }}
          >
            Trả góp 0%
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
