"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export function Header() {
  const { itemCount } = useCart();

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-lg font-semibold text-zinc-900">
          Netvalve Spike Shop
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/" className="text-zinc-600 hover:text-zinc-900">
            Products
          </Link>
          <Link href="/subscriptions" className="text-zinc-600 hover:text-zinc-900">
            Subscriptions
          </Link>
          <Link
            href="/cart"
            className="rounded-full bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-700"
          >
            Cart ({itemCount})
          </Link>
        </nav>
      </div>
    </header>
  );
}
