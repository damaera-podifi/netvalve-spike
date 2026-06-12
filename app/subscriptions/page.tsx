"use client";

import { useCallback, useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { formatBillingInterval } from "@/lib/products";
import type { StoredSubscription } from "@/lib/subscription-store";

type SubscriptionsResponse = {
  subscriptions?: StoredSubscription[];
  error?: string;
};

function formatDate(value?: string | null): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<StoredSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<"cancel" | "rebill" | null>(
    null,
  );

  const loadSubscriptions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/subscriptions");
      const payload = (await response.json()) as SubscriptionsResponse;

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to load subscriptions.");
      }

      setSubscriptions(payload.subscriptions ?? []);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load subscriptions.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSubscriptions();
  }, [loadSubscriptions]);

  async function handleCancel(subscriptionId: string) {
    setActionId(subscriptionId);
    setActionType("cancel");
    setError(null);

    try {
      const response = await fetch("/api/subscriptions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId }),
      });

      const payload = (await response.json()) as {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to cancel subscription.");
      }

      await loadSubscriptions();
    } catch (cancelError) {
      setError(
        cancelError instanceof Error
          ? cancelError.message
          : "Unable to cancel subscription.",
      );
    } finally {
      setActionId(null);
      setActionType(null);
    }
  }

  async function handleRebill(subscriptionId: string) {
    setActionId(subscriptionId);
    setActionType("rebill");
    setError(null);

    try {
      const response = await fetch("/api/subscriptions/rebill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId }),
      });

      const payload = (await response.json()) as {
        error?: string;
        transactionId?: number;
      };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to process rebill.");
      }

      await loadSubscriptions();
    } catch (rebillError) {
      setError(
        rebillError instanceof Error
          ? rebillError.message
          : "Unable to process rebill.",
      );
    } finally {
      setActionId(null);
      setActionType(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Subscriptions</h1>
        <p className="mt-2 text-zinc-600">
          Subscriptions created via gateway-managed recurring ({`/sale`} +{" "}
          {`recurringSchedule`}). Manual {`/rebill`} is available for testing.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-zinc-600">Loading subscriptions...</p>
      ) : subscriptions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
          <p className="text-zinc-600">No subscriptions found yet.</p>
          <p className="mt-2 text-sm text-zinc-500">
            Subscribe to a plan from the home page, then refresh this list.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <ul className="divide-y divide-zinc-200">
            {subscriptions.map((subscription) => {
              const isActive = subscription.status === "active";
              const isBusy = actionId === subscription.id;

              return (
                <li key={subscription.id} className="p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <h2 className="text-lg font-semibold">
                        {subscription.subscriptionName}
                      </h2>
                      <dl className="mt-3 grid gap-2 text-sm text-zinc-600 sm:grid-cols-2">
                        <div>
                          <dt className="font-medium text-zinc-700">Status</dt>
                          <dd className="capitalize">{subscription.status}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-zinc-700">Amount</dt>
                          <dd>
                            {formatPrice(subscription.amount, subscription.currency)}{" "}
                            / {formatBillingInterval(subscription.recurringPeriodDays)}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-medium text-zinc-700">
                            Netvalve subscription
                          </dt>
                          <dd>{subscription.netvalveSubscriptionId ?? "—"}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-zinc-700">
                            Next rebill
                          </dt>
                          <dd>
                            {subscription.recurringSchedule?.startDate ?? "—"}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-medium text-zinc-700">
                            Last rebill
                          </dt>
                          <dd>
                            {subscription.lastRebillTransactionId
                              ? `#${subscription.lastRebillTransactionId} on ${formatDate(subscription.lastRebillAt)}`
                              : "None yet"}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-medium text-zinc-700">Customer</dt>
                          <dd>{subscription.customerEmail}</dd>
                        </div>
                        <div>
                          <dt className="font-medium text-zinc-700">Rebills</dt>
                          <dd>{subscription.rebillHistory.length}</dd>
                        </div>
                      </dl>
                    </div>

                    {isActive ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRebill(subscription.id)}
                          className="h-fit rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
                        >
                          {isBusy && actionType === "rebill"
                            ? "Rebilling..."
                            : "Rebill now"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleCancel(subscription.id)}
                          className="h-fit rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                          {isBusy && actionType === "cancel"
                            ? "Cancelling..."
                            : "Cancel"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <button
        type="button"
        onClick={() => void loadSubscriptions()}
        disabled={loading}
        className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-60"
      >
        Refresh
      </button>
    </div>
  );
}
