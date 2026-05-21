'use client';

import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

// Mounts on the success page and calls the confirm endpoint, then routes to the order page.
// Uses a ref to ensure it only runs once per mount (React strict-mode safe).
export function EspeesConfirmOnMount({ orderIdParam }: { orderIdParam?: string }) {
  const router = useRouter();
  const search = useSearchParams();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const oid = orderIdParam || search.get('oid');
    if (!oid) return;

    fetch('/api/payments/espees/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: oid }),
    })
      .catch((err) => console.error('ESPEES confirm failed:', err))
      .finally(() => router.push(`/account/orders/${oid}`));
  }, [orderIdParam, search, router]);

  return null;
}
