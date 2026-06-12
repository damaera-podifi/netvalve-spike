import { ProductCard } from "@/app/components/product-card";
import { oneTimeProducts, subscriptionProducts } from "@/lib/products";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section>
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="mt-2 text-zinc-600">
            One-time purchases processed via Netvalve Payment API ({`/sale`}).
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {oneTimeProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight">Subscriptions</h2>
          <p className="mt-2 text-zinc-600">
            Gateway-managed recurring via {`/sale`} with {`recurringSchedule`}.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {subscriptionProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
