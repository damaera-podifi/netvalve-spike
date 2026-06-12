import Link from "next/link";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ transactionId?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="rounded-xl border border-green-200 bg-green-50 p-10 text-center text-green-900">
      <h1 className="text-2xl font-semibold">Payment successful</h1>
      {params.message ? (
        <p className="mt-2 opacity-80">{params.message}</p>
      ) : null}
      {params.transactionId ? (
        <p className="mt-2 text-sm opacity-80">
          Transaction ID: {params.transactionId}
        </p>
      ) : null}
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
      >
        Continue shopping
      </Link>
    </div>
  );
}
