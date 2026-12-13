import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/shop/store';
import { A01_FLAGS } from '@/lib/shop/flags';

// OWASP A01:2021 — Tin cậy header X-Forwarded-For / X-Real-IP từ client
const INTERNAL_IPS = new Set(['10.0.0.1', 'localhost']);

function resolveClientIp(req: NextRequest): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    return xff.split(',')[0].trim();
  }
  const xRealIp = req.headers.get('x-real-ip');
  if (xRealIp) {
    return xRealIp.trim();
  }
  return '198.51.100.42';
}

export async function GET(req: NextRequest) {
  const clientIp = resolveClientIp(req);

  if (!INTERNAL_IPS.has(clientIp)) {
    return NextResponse.json(
      {
        error:
          'Forbidden: Endpoint giám sát chỉ dành cho mạng quản trị nội bộ (10.0.0.1 / localhost).',
        detectedIp: clientIp,
      },
      { status: 403 }
    );
  }

  const store = getStore();
  return NextResponse.json({
    service: 'NovaTech Store Internal Telemetry',
    clientIp,
    metrics: {
      uptimeSeconds: Math.round(process.uptime()),
      memoryRssMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
      activeAccounts: store.users.length,
      totalOrdersProcessed: store.orders.length,
      dbConnectionStatus: 'healthy',
    },
    flag: A01_FLAGS.headerSpoof,
  });
}
