"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import {
  formatBillingInterval,
  isSubscriptionProduct,
} from "@/lib/products";

type CheckoutForm = {
  customerEmail: string;
  customerName: string;
  customerLastName: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZipCode: string;
  customerCountryCode: string;
  customerPhone: string;
  cardNumber: string;
  cardExpireMonth: string;
  cardExpireYear: string;
  cardSecurityCode: string;
  cardHolderName: string;
};

const initialForm: CheckoutForm = {
  customerEmail: "buyer@example.com",
  customerName: "Jane",
  customerLastName: "Doe",
  customerAddress: "123 Main St",
  customerCity: "New York",
  customerState: "NY",
  customerZipCode: "10001",
  customerCountryCode: "US",
  customerPhone: "+12025551234",
  cardNumber: "4012000098765439",
  cardExpireMonth: "12",
  cardExpireYear: "2030",
  cardSecurityCode: "123",
  cardHolderName: "Jane Doe",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, subtotal, currency, hasSubscription, clearCart } = useCart();
  const [form, setForm] = useState<CheckoutForm>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (lines.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
        <h1 className="text-2xl font-semibold">Nothing to checkout</h1>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Back to products
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerDetails: {
            customerEmail: form.customerEmail,
            customerName: form.customerName,
            customerLastName: form.customerLastName,
            customerAddress: form.customerAddress,
            customerCity: form.customerCity,
            customerState: form.customerState,
            customerZipCode: form.customerZipCode,
            customerCountryCode: form.customerCountryCode,
            customerPhone: form.customerPhone,
          },
          cardDetails: {
            cardNumber: form.cardNumber,
            cardExpireMonth: form.cardExpireMonth,
            cardExpireYear: form.cardExpireYear,
            cardSecurityCode: form.cardSecurityCode,
            cardHolderName: form.cardHolderName,
          },
          items: lines.map((line) => ({
            productId: line.productId,
            name: line.product.name,
            quantity: line.quantity,
            unitPrice: line.product.price,
          })),
          amount: subtotal,
          currency,
        }),
      });

      const payload = (await response.json()) as {
        transactionId?: number;
        subscriptionId?: string;
        netvalveSubscriptionId?: number;
        transactionType?: string;
        responseMessage?: string;
        error?: string;
      };

      if (!response.ok || !payload.transactionId) {
        throw new Error(payload.error ?? "Checkout failed.");
      }

      clearCart();

      const successParams = new URLSearchParams({
        transactionId: String(payload.transactionId),
        message: payload.responseMessage ?? "Payment approved",
      });

      if (payload.subscriptionId) {
        successParams.set("subscriptionId", payload.subscriptionId);
      }
      if (payload.netvalveSubscriptionId) {
        successParams.set(
          "netvalveSubscriptionId",
          String(payload.netvalveSubscriptionId),
        );
      }
      if (payload.transactionType) {
        successParams.set("transactionType", payload.transactionType);
      }

      router.push(`/checkout/success?${successParams.toString()}`);
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "Checkout failed.",
      );
      setLoading(false);
    }
  }

  function updateField<K extends keyof CheckoutForm>(
    key: K,
    value: CheckoutForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
        <p className="mt-2 text-zinc-600">
          {hasSubscription
            ? "POST /sale with recurringSchedule (Netvalve sets transactionType; EPX often returns SALE for the initial CIT charge)."
            : "Processes payment via Netvalve Payment API (`/sale`)."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Customer
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="First name"
                value={form.customerName}
                onChange={(value) => updateField("customerName", value)}
              />
              <Field
                label="Last name"
                value={form.customerLastName}
                onChange={(value) => updateField("customerLastName", value)}
              />
            </div>
            <Field
              label="Email"
              type="email"
              value={form.customerEmail}
              onChange={(value) => updateField("customerEmail", value)}
            />
            <Field
              label="Phone"
              value={form.customerPhone}
              onChange={(value) => updateField("customerPhone", value)}
            />
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Card (sandbox test values pre-filled)
            </legend>
            <Field
              label="Card number"
              value={form.cardNumber}
              onChange={(value) => updateField("cardNumber", value)}
            />
            <Field
              label="Cardholder name"
              value={form.cardHolderName}
              onChange={(value) => updateField("cardHolderName", value)}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field
                label="Expiry month"
                value={form.cardExpireMonth}
                onChange={(value) => updateField("cardExpireMonth", value)}
              />
              <Field
                label="Expiry year"
                value={form.cardExpireYear}
                onChange={(value) => updateField("cardExpireYear", value)}
              />
              <Field
                label="CVV"
                value={form.cardSecurityCode}
                onChange={(value) => updateField("cardSecurityCode", value)}
              />
            </div>
          </fieldset>

          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.push("/cart")}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-60"
            >
              {loading
                ? "Processing..."
                : hasSubscription
                  ? "Subscribe"
                  : "Pay now"}
            </button>
          </div>
        </form>
      </section>

      <aside className="h-fit rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((line) => (
            <li key={line.productId} className="flex justify-between gap-4">
              <span>
                {line.product.name} x {line.quantity}
                {isSubscriptionProduct(line.product) &&
                line.product.subscription ? (
                  <span className="block text-xs text-zinc-500">
                    Renews every{" "}
                    {formatBillingInterval(
                      line.product.subscription.recurringPeriodDays,
                    )}
                  </span>
                ) : null}
              </span>
              <span>{formatPrice(line.lineTotal, line.product.currency)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-zinc-200 pt-4 font-semibold">
          <span>{hasSubscription ? "Due today" : "Total"}</span>
          <span>{formatPrice(subtotal, currency)}</span>
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-zinc-700">{label}</span>
      <input
        type={type}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-zinc-300 px-3 py-2"
      />
    </label>
  );
}
