import Link from 'next/link';

export default function ShopFooter() {
  return (
    <footer className="relative z-10 mt-24 border-t border-zinc-200/80 bg-white/70 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="font-heading text-base font-bold text-zinc-950 dark:text-white">
              NovaTech Store
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Hệ thống bán lẻ laptop, phụ kiện công nghệ và thiết bị thông minh chính hãng.
              Giao nhanh 2 giờ tại TP. HCM &amp; Hà Nội.
            </p>
          </div>
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Mua sắm
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/shop" className="transition hover:text-emerald-500">
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link href="/shop/cart" className="transition hover:text-emerald-500">
                  Giỏ hàng của tôi
                </Link>
              </li>
              <li>
                <Link href="/shop/orders" className="transition hover:text-emerald-500">
                  Tra cứu đơn hàng
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Hỗ trợ khách hàng
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>Hotline: 1900 6868 (8:00 - 21:00)</li>
              <li>Email: support@novatech.vn</li>
              <li>Bảo hành chính hãng 24 tháng</li>
            </ul>
          </div>
          <div>
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Hệ thống
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/shop/account" className="transition hover:text-emerald-500">
                  Hồ sơ tài khoản
                </Link>
              </li>
              <li>
                <Link
                  href="/api/shop/internal/metrics"
                  className="transition hover:text-emerald-500"
                >
                  Trạng thái máy chủ nội bộ
                </Link>
              </li>
              <li>
                <Link
                  href="/"
                  className="font-mono text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
                >
                  ← Quay lại VulnLab Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-zinc-200/70 pt-6 text-center font-mono text-xs text-zinc-500 dark:border-zinc-800/70">
          © 2026 NovaTech Store · VulnLab OWASP Top 10 (A01).
        </div>
      </div>
    </footer>
  );
}
