"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import {
  formatBillingInterval,
  isSubscriptionProduct,
  type Product,
} from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [message, setMessage] = useState<string | null>(null);
  const subscription = isSubscriptionProduct(product) ? product.subscription : null;

  function handleAdd() {
    const error = addItem(product.id);
    setMessage(error ?? "Added to cart.");
  }

  return (
    <article className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-32 items-center justify-center rounded-lg bg-zinc-100 text-sm font-medium text-zinc-500">
        {product.name.slice(0, 2).toUpperCase()}
      </div>
      {subscription ? (
        <span className="mb-2 w-fit rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
          Subscription
        </span>
      ) : null}
      <h2 className="text-lg font-semibold text-zinc-900">{product.name}</h2>
      <p className="mt-2 flex-1 text-sm text-zinc-600">{product.description}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div>
          <span className="text-lg font-semibold text-zinc-900">
            {formatPrice(product.price, product.currency)}
          </span>
          {subscription ? (
            <p className="text-xs text-zinc-500">
              per {formatBillingInterval(subscription.recurringPeriodDays)}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          {subscription ? "Subscribe" : "Add to cart"}
        </button>
      </div>
      {message ? (
        <p className="mt-3 text-xs text-zinc-500" aria-live="polite">
          {message}
        </p>
      ) : null}
    </article>
  );
}
