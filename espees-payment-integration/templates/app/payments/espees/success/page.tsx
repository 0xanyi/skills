import { EspeesConfirmOnMount } from '@/components/payments/EspeesConfirmOnMount';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ oid?: string }>;
}) {
  const { oid } = await searchParams;
  return (
    <div className="max-w-xl mx-auto p-8 text-center">
      <h1 className="text-2xl font-semibold">Confirming your payment…</h1>
      <p className="text-gray-600 mt-2">Please wait while we verify the transaction.</p>
      <EspeesConfirmOnMount orderIdParam={oid} />
    </div>
  );
}
