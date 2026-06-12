"use client";

import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <article className="flex flex-col rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex h-32 items-center justify-center rounded-lg bg-zinc-100 text-sm font-medium text-zinc-500">
        {product.name.slice(0, 2).toUpperCase()}
      </div>
      <h2 className="text-lg font-semibold text-zinc-900">{product.name}</h2>
      <p className="mt-2 flex-1 text-sm text-zinc-600">{product.description}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-lg font-semibold text-zinc-900">
          {formatPrice(product.price, product.currency)}
        </span>
        <button
          type="button"
          onClick={() => addItem(product.id)}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}
