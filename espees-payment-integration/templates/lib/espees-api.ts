import { z } from 'zod';

// ESPEES merchant API endpoints. These are public and identical across all merchants.
const ESPEES_ENDPOINTS = {
  createProduct: 'https://api.espees.org/v2/payment/product',
  confirmPayment: 'https://api.espees.org/v2/payment/confirm/',
  paymentPage: (paymentRef: string) => `https://payment.espees.org/pay/${paymentRef}`,
} as const;

const ConfigSchema = z.object({
  apiKey: z.string().min(1, 'ESPEES_API_KEY is required'),
  merchantWallet: z.string().min(1, 'ESPEES_MERCHANT_WALLET is required'),
  successUrl: z.string().url('ESPEES_SUCCESS_URL must be a valid URL'),
  failUrl: z.string().url('ESPEES_FAIL_URL must be a valid URL'),
});

export type EspeesCreateProductParams = {
  productSku: string;                   // unique per payment attempt — use orderReference/orderId
  narration: string;                    // human-readable description shown on payment page
  price: number;                        // amount in ESPEES (float)
  userData?: Record<string, unknown>;   // echoed back on confirm — stash orderId/userId here
  successUrl?: string;
  failUrl?: string;
};

export type EspeesCreateProductResult = {
  statusCode: number;
  payment_ref: string;
  message: string;
};

export type EspeesConfirmResult = {
  customer_username?: string;
  product_sku?: string;
  narration?: string;
  price?: number;
  // NOTE: 'NOT  FOUND' has a literal double space in the API response.
  transaction_status?: 'APPROVED' | 'DECLINE' | 'PENDING' | 'NOT  FOUND' | string;
  status_details?: string;
  transaction_date?: string;            // 'DD-MM-YYYY H:mm:ss'
  user_data?: Record<string, unknown>;
};

export function getEspeesConfig(overrides?: Partial<z.infer<typeof ConfigSchema>>) {
  return ConfigSchema.parse({
    apiKey: process.env.ESPEES_API_KEY,
    merchantWallet: process.env.ESPEES_MERCHANT_WALLET,
    successUrl:
      overrides?.successUrl ||
      process.env.ESPEES_SUCCESS_URL ||
      `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000'}/payments/espees/success`,
    failUrl:
      overrides?.failUrl ||
      process.env.ESPEES_FAIL_URL ||
      `${process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000'}/payments/espees/fail`,
    ...overrides,
  });
}

export async function createEspeesProduct(
  params: EspeesCreateProductParams
): Promise<EspeesCreateProductResult> {
  const cfg = getEspeesConfig({ successUrl: params.successUrl, failUrl: params.failUrl });

  const body = {
    product_sku: params.productSku,
    narration: params.narration,
    price: params.price,
    merchant_wallet: cfg.merchantWallet,
    success_url: cfg.successUrl,
    fail_url: cfg.failUrl,
    user_data: params.userData || {},
  } as const;

  const res = await fetch(ESPEES_ENDPOINTS.createProduct, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': cfg.apiKey },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ESPEES create product failed (${res.status}): ${text}`);
  }
  const data = (await res.json()) as EspeesCreateProductResult;
  if (!data?.payment_ref) throw new Error('ESPEES response missing payment_ref');
  return data;
}

export async function confirmEspeesPayment(paymentRef: string): Promise<EspeesConfirmResult> {
  const cfg = getEspeesConfig();
  const res = await fetch(ESPEES_ENDPOINTS.confirmPayment, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': cfg.apiKey },
    body: JSON.stringify({ payment_ref: paymentRef }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ESPEES confirm failed (${res.status}): ${text}`);
  }
  return (await res.json()) as EspeesConfirmResult;
}

export function getEspeesPaymentPageUrl(paymentRef: string) {
  return ESPEES_ENDPOINTS.paymentPage(paymentRef);
}
