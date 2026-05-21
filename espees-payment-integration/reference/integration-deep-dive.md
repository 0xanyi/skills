# ESPEES Integration Deep Dive

This is the long-form companion to `SKILL.md`. Read this when something isn't behaving and you need to understand the *why*, or when you're adapting the integration to a non-Next.js app.

---

## 1. Why a hosted gateway

ESPEES is a hosted-checkout flow. Your server never touches a wallet, a private key, or card details. The user is bounced to `payment.espees.org`, performs the transaction in their KingsChat-linked wallet, and is bounced back. You never call a "charge" endpoint — payment success is determined by polling `confirm`.

Trade-offs:

- **Pro:** zero PCI scope, no wallet integration on your side, customer keeps custody.
- **Con:** no webhook. The only authoritative signal is the confirm endpoint, so you must poll.

---

## 2. State machine

```
                ┌───────────────────────────┐
                │  Order created            │
                │  Payment row created      │
                │  paymentStatus = PENDING  │
                └────────────┬──────────────┘
                             │ user clicks "Pay with ESPEES"
                             ▼
                ┌───────────────────────────┐
                │  createEspeesProduct      │
                │  → payment_ref            │
                │  saved on Payment         │
                └────────────┬──────────────┘
                             │ redirect to payment.espees.org/pay/<ref>
                             ▼
                ┌───────────────────────────┐
                │  User pays / declines     │
                │  / abandons               │
                └────────────┬──────────────┘
                             │ ESPEES bounces back to success_url / fail_url
                             ▼
                ┌───────────────────────────┐
                │  success page mounts      │
                │  → POST /confirm          │
                └────────────┬──────────────┘
                             │ confirmEspeesPayment(ref)
                             ▼
        ┌────────────────┬───────────────┬─────────────────┐
        │ APPROVED       │ DECLINE       │ PENDING         │
        │ → VERIFIED     │ → REJECTED    │ → still PENDING │
        │ → CONFIRMED    │ → PAYMENT_…   │ (poll again)    │
        └────────────────┴───────────────┴─────────────────┘
```

The "still PENDING" arrow is why you also need a background reconciler. Users sometimes close the tab between paying and the success-page mount; without a backup poll, those payments never get marked as `VERIFIED`.

---

## 3. Background reconciliation

The skill's API routes only handle the foreground path. For production, add a cron job (Vercel cron, GitHub Actions, or a queue worker) that runs every 5–15 minutes and:

```ts
const stale = await db.payment.findMany({
  where: {
    paymentStatus: 'PENDING',
    espeesPaymentRef: { not: null },
    createdAt: { lt: new Date(Date.now() - 5 * 60 * 1000) },
  },
});
for (const p of stale) {
  // Same logic as the confirm route, but bypassing the user-session check.
  // Extract the body of the confirm route into a service function and call it here.
}
```

Keep the foreground confirm route untouched (it does an auth check that you don't want in a cron); just share the underlying ESPEES call + DB update via a small `reconcileEspeesPayment(paymentId)` helper.

---

## 4. Idempotency

Two things must be idempotent:

1. **Initiate.** If the user double-clicks, refreshes, or comes back later, do not create a new `payment_ref`. The initiate route does this by checking `order.payment?.espeesPaymentRef` first.
2. **Confirm.** It's safe to call confirm multiple times — ESPEES returns the same payload. The DB update is idempotent because `paymentStatus` transitions are based on the latest `transaction_status`.

What is **not** idempotent: a `product_sku` collision. ESPEES treats `product_sku` as a unique identifier *per payment attempt*. If you reuse the same SKU for a different order, the create call may fail or attach to the wrong record. Always derive `product_sku` from something unique per order (`orderReference` or `orderId`).

---

## 5. Edge cases observed in production

| Symptom | Cause | Fix |
|---|---|---|
| User pays but order stays PENDING | Closed the tab before success page loaded | Background reconciler |
| `transaction_status === 'NOT  FOUND'` (double space) | User never completed payment | Leave status alone; eventually expires |
| Create call returns 4xx with no clear message | `merchant_wallet` doesn't match the wallet associated with `ESPEES_API_KEY` | Double-check both env vars are from the same merchant account |
| Currency confusion | `price` is in ESPEES, not USD/NGN | Convert before sending. ESPEES is roughly 1:1 with USD but uses its own ledger. |
| Success URL hit but no `oid=` param | Forgot to include `?oid=<orderId>` when calling `createEspeesProduct` | Always pass per-order `successUrl`/`failUrl` (the included initiate route does this) |
| 401 on confirm from cron | Cron is calling the user-facing `/confirm` endpoint | Use a service function instead, or create a separate admin-authed reconcile endpoint |
| `transaction_date` parses to wrong day | Format is `DD-MM-YYYY H:mm:ss` (day-first) — `new Date()` may misinterpret | Parse explicitly if ordering matters: `const [d,m,y,...] = ...` |

---

## 6. Going live

Pre-launch checklist:

- [ ] Production `ESPEES_API_KEY` rotated from any dev key
- [ ] `ESPEES_MERCHANT_WALLET` matches the live merchant account
- [ ] `NEXT_PUBLIC_APP_URL` is the production origin (https, no trailing slash, no localhost)
- [ ] Success and fail pages handle missing/invalid `oid` without crashing
- [ ] Background reconciler scheduled and tested
- [ ] At least one end-to-end payment completed against the live gateway with a small amount
- [ ] Refund flow understood (ESPEES doesn't have an API for refunds — they happen out-of-band via the merchant dashboard)

---

## 7. Non-Next.js adoption

The HTTP shape is framework-agnostic. To port:

- `createEspeesProduct` / `confirmEspeesPayment` in `templates/lib/espees-api.ts` only depend on `fetch` and `process.env`. Drop them into any Node app.
- The two route handlers can be turned into Express/Fastify/Hono handlers with minor signature changes — the body of each is plain JS that doesn't depend on Next.js specifics beyond `NextResponse.json`.
- The success/fail pages just need to call `/api/payments/espees/confirm` on mount; any framework works.
