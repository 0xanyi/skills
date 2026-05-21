export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ oid?: string }>;
}) {
  const { oid } = await searchParams;
  return (
    <div className="max-w-xl mx-auto p-8 text-center">
      <h1 className="text-2xl font-semibold">Payment failed</h1>
      <p className="text-gray-600 mt-2">
        Your ESPEES payment could not be completed. You can try again from your order page.
      </p>
      {oid && (
        <a
          href={`/account/orders/${oid}`}
          className="inline-block mt-4 text-emerald-700 underline"
        >
          Back to order
        </a>
      )}
    </div>
  );
}
