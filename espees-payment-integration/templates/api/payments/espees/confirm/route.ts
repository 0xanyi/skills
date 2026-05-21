import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { confirmEspeesPayment } from '@/lib/espees-api';

// POST /api/payments/espees/confirm  { orderId }
// Polls ESPEES for the latest transaction state and reconciles the local Payment + Order.
// Call from the success page on mount, and also from a background reconciliation job for any
// payment that has been PENDING for more than a few minutes.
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

    const payment = await db.payment.findFirst({
      where: { orderId },
      include: { order: true },
    });
    if (!payment || payment.order.userId !== session.user.id) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }
    if (!payment.espeesPaymentRef) {
      return NextResponse.json(
        { error: 'No ESPEES reference for this payment' },
        { status: 400 }
      );
    }

    const result = await confirmEspeesPayment(payment.espeesPaymentRef);
    const txn = (result.transaction_status || '').toUpperCase();

    let paymentStatusUpdate: 'PENDING' | 'VERIFIED' | 'REJECTED' | undefined;
    let orderStatusUpdate: 'PAYMENT_PENDING' | 'CONFIRMED' | undefined;

    if (txn === 'APPROVED') {
      paymentStatusUpdate = 'VERIFIED';
      orderStatusUpdate = 'CONFIRMED';
    } else if (txn === 'DECLINE') {
      paymentStatusUpdate = 'REJECTED';
      orderStatusUpdate = 'PAYMENT_PENDING';
    } else if (txn === 'PENDING') {
      paymentStatusUpdate = 'PENDING';
    }
    // 'NOT  FOUND' (double-space) and anything else: leave statuses alone.

    const updated = await db.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          espeesTransactionStatus: result.transaction_status,
          espeesStatusDetails: result.status_details,
          espeesTransactionDate: result.transaction_date
            ? new Date(result.transaction_date)
            : undefined,
          espeesCustomerUsername: result.customer_username,
          paymentStatus: paymentStatusUpdate,
        },
      });
      if (orderStatusUpdate) {
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: orderStatusUpdate },
        });
      }
      return updatedPayment;
    });

    return NextResponse.json({
      success: true,
      data: {
        transactionStatus: result.transaction_status,
        statusDetails: result.status_details,
        paymentStatus: updated.paymentStatus,
      },
    });
  } catch (error) {
    console.error('ESPEES confirm error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to confirm payment' },
      { status: 500 }
    );
  }
}
