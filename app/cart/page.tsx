"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import {
  formatBillingInterval,
  isSubscriptionProduct,
} from "@/lib/products";

export default function CartPage() {
  const { lines, subtotal, currency, hasSubscription, updateQuantity, removeItem } =
    useCart();

  if (lines.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-zinc-600">Add a product before checkout.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Cart</h1>
        <p className="mt-2 text-zinc-600">
          {hasSubscription
            ? "Subscription checkout supports one plan at a time."
            : "Review items before checkout."}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <ul className="divide-y divide-zinc-200">
          {lines.map((line) => (
            <li
              key={line.productId}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="font-semibold">{line.product.name}</h2>
                <p className="text-sm text-zinc-600">
                  {formatPrice(line.product.price, line.product.currency)} each
                </p>
                {isSubscriptionProduct(line.product) &&
                line.product.subscription ? (
                  <p className="mt-1 text-xs text-indigo-700">
                    Billed every{" "}
                    {formatBillingInterval(
                      line.product.subscription.recurringPeriodDays,
                    )}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-4">
                {!isSubscriptionProduct(line.product) ? (
                  <label className="flex items-center gap-2 text-sm">
                    Qty
                    <input
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(event) =>
                        updateQuantity(
                          line.productId,
                          Number(event.target.value),
                        )
                      }
                      className="w-16 rounded-md border border-zinc-300 px-2 py-1"
                    />
                  </label>
                ) : (
                  <span className="text-sm text-zinc-500">Qty 1</span>
                )}
                <span className="min-w-24 text-right font-medium">
                  {formatPrice(line.lineTotal, line.product.currency)}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(line.productId)}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-5">
        <div>
          <p className="text-sm text-zinc-600">
            {hasSubscription ? "Due today" : "Subtotal"}
          </p>
          <p className="text-2xl font-semibold">
            {formatPrice(subtotal, currency)}
          </p>
        </div>
        <Link
          href="/checkout"
          className="rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
