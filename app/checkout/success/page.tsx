import Link from "next/link";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    transactionId?: string;
    subscriptionId?: string;
    netvalveSubscriptionId?: string;
    transactionType?: string;
    message?: string;
  }>;
}) {
  const params = await searchParams;
  const isSubscription = Boolean(
    params.subscriptionId || params.netvalveSubscriptionId,
  );

  return (
    <div className="rounded-xl border border-green-200 bg-green-50 p-10 text-center text-green-900">
      <h1 className="text-2xl font-semibold">
        {isSubscription ? "Subscription started" : "Payment successful"}
      </h1>
      {params.message ? (
        <p className="mt-2 opacity-80">{params.message}</p>
      ) : null}
      {params.transactionId ? (
        <p className="mt-2 text-sm opacity-80">
          Transaction ID: {params.transactionId}
        </p>
      ) : null}
      {params.netvalveSubscriptionId ? (
        <p className="mt-2 text-sm opacity-80">
          Netvalve subscription ID: {params.netvalveSubscriptionId}
        </p>
      ) : null}
      {params.transactionType ? (
        <p className="mt-2 text-sm opacity-80">
          Transaction type: {params.transactionType}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {isSubscription ? (
          <Link
            href="/subscriptions"
            className="inline-block rounded-lg border border-green-700 px-4 py-2 text-sm font-medium text-green-900 hover:bg-green-100"
          >
            View subscriptions
          </Link>
        ) : null}
        <Link
          href="/"
          className="inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
