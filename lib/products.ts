export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
};

export const products: Product[] = [
  {
    id: "prod-001",
    name: "Wireless Headphones",
    description: "Noise-cancelling over-ear headphones with 30h battery.",
    price: 79.99,
    currency: "USD",
  },
  {
    id: "prod-002",
    name: "Smart Watch",
    description: "Fitness tracking, heart rate monitor, and GPS.",
    price: 149.0,
    currency: "USD",
  },
  {
    id: "prod-003",
    name: "USB-C Hub",
    description: "7-in-1 adapter with HDMI, SD card, and 100W pass-through.",
    price: 34.5,
    currency: "USD",
  },
  {
    id: "prod-004",
    name: "Mechanical Keyboard",
    description: "Compact 65% layout with hot-swappable switches.",
    price: 89.0,
    currency: "USD",
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
