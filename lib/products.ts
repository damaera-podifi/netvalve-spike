export type SubscriptionConfig = {
  recurringPeriodDays: number;
  subscriptionName: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  kind: "one-time" | "subscription";
  subscription?: SubscriptionConfig;
};

export const products: Product[] = [
  {
    id: "prod-001",
    name: "Wireless Headphones",
    description: "Noise-cancelling over-ear headphones with 30h battery.",
    price: 79.99,
    currency: "USD",
    kind: "one-time",
  },
  {
    id: "prod-002",
    name: "Smart Watch",
    description: "Fitness tracking, heart rate monitor, and GPS.",
    price: 149.0,
    currency: "USD",
    kind: "one-time",
  },
  {
    id: "prod-003",
    name: "USB-C Hub",
    description: "7-in-1 adapter with HDMI, SD card, and 100W pass-through.",
    price: 34.5,
    currency: "USD",
    kind: "one-time",
  },
  {
    id: "prod-004",
    name: "Mechanical Keyboard",
    description: "Compact 65% layout with hot-swappable switches.",
    price: 89.0,
    currency: "USD",
    kind: "one-time",
  },
  {
    id: "sub-001",
    name: "Premium Support",
    description: "Priority email support with same-day responses.",
    price: 9.99,
    currency: "USD",
    kind: "subscription",
    subscription: {
      recurringPeriodDays: 30,
      subscriptionName: "Premium Support Monthly",
    },
  },
  {
    id: "sub-002",
    name: "Cloud Storage 100GB",
    description: "Encrypted cloud storage with automatic backups.",
    price: 4.99,
    currency: "USD",
    kind: "subscription",
    subscription: {
      recurringPeriodDays: 30,
      subscriptionName: "Cloud Storage 100GB Monthly",
    },
  },
  {
    id: "sub-003",
    name: "Pro Analytics",
    description: "Advanced dashboards and export tools.",
    price: 19.99,
    currency: "USD",
    kind: "subscription",
    subscription: {
      recurringPeriodDays: 30,
      subscriptionName: "Pro Analytics Monthly",
    },
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function isSubscriptionProduct(product: Product): boolean {
  return product.kind === "subscription" && product.subscription != null;
}

export const oneTimeProducts = products.filter(
  (product) => product.kind === "one-time",
);

export const subscriptionProducts = products.filter(isSubscriptionProduct);

export function formatBillingInterval(days: number): string {
  if (days === 30) {
    return "month";
  }
  if (days === 7) {
    return "week";
  }
  if (days === 365) {
    return "year";
  }
  return `${days} days`;
}
