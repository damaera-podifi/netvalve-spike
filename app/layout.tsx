import type { Metadata } from "next";
import { CartProvider } from "@/lib/cart-context";
import { Header } from "@/app/components/header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Netvalve Spike Shop",
  description:
    "Minimal shop spike for Netvalve one-time payments and gateway-managed subscriptions",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        <CartProvider>
          <Header />
          <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}
