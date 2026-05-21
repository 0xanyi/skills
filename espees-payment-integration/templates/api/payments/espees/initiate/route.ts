import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { createEspeesProduct, getEspeesPaymentPageUrl } from '@/lib/espees-api';

// POST /api/payments/espees/initiate  { orderId }
// Creates an ESPEES payment ref for the given order and returns the hosted payment URL.
// Idempotent: if a payment_ref already exists, the existing URL is returned.
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { orderId } = await request.json();
    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    const order = await db.order.findFirst({
      where: { id: orderId, userId: session.user.id },
      include: { product: true, payment: true },
    });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Reuse existing payment_ref if we have one.
    if (order.payment?.espeesPaymentRef) {
      return NextResponse.json({
        success: true,
        data: { paymentUrl: getEspeesPaymentPageUrl(order.payment.espeesPaymentRef) },
      });
    }

    const payment =
      order.payment ?? (await db.payment.create({ data: { orderId: order.id } }));

    const productSku = (order as any).orderReference || order.id;
    const narration = `${order.product.name} - Order ${productSku}`;
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXTAUTH_URL ||
      'http://localhost:3000';

    const { payment_ref } = await createEspeesProduct({
      productSku,
      narration,
      price: order.totalAmount,
      userData: {
        orderId: order.id,
        orderReference: (order as any).orderReference,
        userId: order.userId,
      },
      successUrl: `${baseUrl}/payments/espees/success?oid=${order.id}`,
      failUrl: `${baseUrl}/payments/espees/fail?oid=${order.id}`,
    });

    await db.payment.update({
      where: { id: payment.id },
      data: { espeesPaymentRef: payment_ref, paymentStatus: 'PENDING' },
    });

    return NextResponse.json({
      success: true,
      data: { paymentUrl: getEspeesPaymentPageUrl(payment_ref) },
    });
  } catch (error) {
    console.error('ESPEES initiate error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to initiate payment' },
      { status: 500 }
    );
  }
}
