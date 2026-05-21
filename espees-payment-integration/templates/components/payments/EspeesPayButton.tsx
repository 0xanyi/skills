'use client';

import { useState } from 'react';

export function EspeesPayButton({ orderId }: { orderId: string }) {
  const [loading, setLoading] = useState(false);

  const startPayment = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payments/espees/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.data?.paymentUrl) {
        throw new Error(data?.error || 'Failed to initiate ESPEES payment');
      }
      window.location.href = data.data.paymentUrl as string;
    } catch (err) {
      console.error(err);
      setLoading(false);
      alert(err instanceof Error ? err.message : 'Payment initiation failed');
    }
  };

  return (
    <button
      type="button"
      onClick={startPayment}
      disabled={loading}
      className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-4 py-2 rounded"
    >
      {loading ? 'Redirecting…' : 'Pay with ESPEES'}
    </button>
  );
}
