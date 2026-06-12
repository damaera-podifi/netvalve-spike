import { ProductCard } from "@/app/components/product-card";
import { products } from "@/lib/products";

export default function HomePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <p className="mt-2 text-zinc-600">
          Dummy catalog for testing add-to-cart and Netvalve hosted checkout.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
