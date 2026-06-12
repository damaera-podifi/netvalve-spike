import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { RecurringSchedule } from "@/lib/netvalve";

export type StoredSubscription = {
  id: string;
  productId: string;
  subscriptionName: string;
  originalTransactionId: number;
  netvalveSubscriptionId?: number;
  amount: number;
  currency: string;
  recurringPeriodDays: number;
  recurringSchedule?: RecurringSchedule;
  status: "active" | "cancelled";
  customerEmail: string;
  createdAt: string;
  lastRebillTransactionId?: number;
  lastRebillAt?: string;
  rebillHistory: Array<{ transactionId: number; at: string }>;
};

type SubscriptionStore = {
  subscriptions: StoredSubscription[];
};

const STORE_PATH = path.join(process.cwd(), "data", "subscriptions.json");

async function readStore(): Promise<SubscriptionStore> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as SubscriptionStore;
    return {
      subscriptions: Array.isArray(parsed.subscriptions)
        ? parsed.subscriptions
        : [],
    };
  } catch {
    return { subscriptions: [] };
  }
}

async function writeStore(store: SubscriptionStore): Promise<void> {
  await mkdir(path.dirname(STORE_PATH), { recursive: true });
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2));
}

export async function listStoredSubscriptions(): Promise<StoredSubscription[]> {
  const store = await readStore();
  return store.subscriptions.sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  );
}

export async function getStoredSubscription(
  id: string,
): Promise<StoredSubscription | undefined> {
  const store = await readStore();
  return store.subscriptions.find((subscription) => subscription.id === id);
}

export async function createStoredSubscription(input: {
  productId: string;
  subscriptionName: string;
  originalTransactionId: number;
  netvalveSubscriptionId?: number;
  amount: number;
  currency: string;
  recurringPeriodDays: number;
  recurringSchedule?: RecurringSchedule;
  customerEmail: string;
}): Promise<StoredSubscription> {
  const store = await readStore();
  const subscription: StoredSubscription = {
    id: randomUUID(),
    productId: input.productId,
    subscriptionName: input.subscriptionName,
    originalTransactionId: input.originalTransactionId,
    netvalveSubscriptionId: input.netvalveSubscriptionId,
    amount: input.amount,
    currency: input.currency,
    recurringPeriodDays: input.recurringPeriodDays,
    recurringSchedule: input.recurringSchedule,
    status: "active",
    customerEmail: input.customerEmail,
    createdAt: new Date().toISOString(),
    rebillHistory: [],
  };

  store.subscriptions.push(subscription);
  await writeStore(store);

  return subscription;
}

export async function cancelStoredSubscription(
  id: string,
): Promise<StoredSubscription | undefined> {
  const store = await readStore();
  const subscription = store.subscriptions.find((entry) => entry.id === id);

  if (!subscription) {
    return undefined;
  }

  subscription.status = "cancelled";
  await writeStore(store);

  return subscription;
}

export async function recordStoredRebill(input: {
  id: string;
  transactionId: number;
}): Promise<StoredSubscription | undefined> {
  const store = await readStore();
  const subscription = store.subscriptions.find((entry) => entry.id === input.id);

  if (!subscription) {
    return undefined;
  }

  const rebilledAt = new Date().toISOString();
  subscription.lastRebillTransactionId = input.transactionId;
  subscription.lastRebillAt = rebilledAt;
  subscription.rebillHistory.push({
    transactionId: input.transactionId,
    at: rebilledAt,
  });

  await writeStore(store);

  return subscription;
}
