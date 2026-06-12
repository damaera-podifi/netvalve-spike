import { NextResponse } from "next/server";
import {
  buildRecurringSchedule,
  processSale,
  type CardDetails,
  type CheckoutItem,
  type CustomerDetails,
} from "@/lib/netvalve";
import { getProduct, isSubscriptionProduct } from "@/lib/products";
import { createStoredSubscription } from "@/lib/subscription-store";

type CheckoutRequestBody = {
  amount: number;
  currency: string;
  customerDetails: CustomerDetails;
  cardDetails: CardDetails;
  items: CheckoutItem[];
};

function getCustomerIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "203.0.113.1"
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutRequestBody;

    if (!body.items?.length || body.amount <= 0) {
      return NextResponse.json(
        { error: "Cart is empty or total is invalid." },
        { status: 400 },
      );
    }

    if (!body.cardDetails?.cardNumber) {
      return NextResponse.json(
        { error: "Card details are required." },
        { status: 400 },
      );
    }

    const products = body.items.map((item) => ({
      item,
      product: getProduct(item.productId),
    }));

    if (products.some(({ product }) => !product)) {
      return NextResponse.json(
        { error: "One or more cart items are invalid." },
        { status: 400 },
      );
    }

    const subscriptionItems = products.filter(
      ({ product }) => product && isSubscriptionProduct(product),
    );
    const oneTimeItems = products.filter(
      ({ product }) => product && !isSubscriptionProduct(product),
    );

    if (subscriptionItems.length > 0 && oneTimeItems.length > 0) {
      return NextResponse.json(
        {
          error:
            "Subscriptions and one-time products cannot be checked out together.",
        },
        { status: 400 },
      );
    }

    if (subscriptionItems.length > 1) {
      return NextResponse.json(
        { error: "Checkout one subscription plan at a time." },
        { status: 400 },
      );
    }

    const orderDesc = body.items
      .map((item) => `${item.name} x${item.quantity}`)
      .join(", ");

    let recurringSchedule;

    if (subscriptionItems.length === 1) {
      const { item, product } = subscriptionItems[0];

      if (!product?.subscription) {
        return NextResponse.json(
          { error: "Subscription configuration is missing." },
          { status: 400 },
        );
      }

      if (item.quantity !== 1) {
        return NextResponse.json(
          { error: "Subscription quantity must be 1." },
          { status: 400 },
        );
      }

      recurringSchedule = buildRecurringSchedule({
        subscriptionName: product.subscription.subscriptionName,
        recurringPeriodDays: product.subscription.recurringPeriodDays,
        recurringAmount: product.price,
      });
    }

    const result = await processSale({
      amount: body.amount,
      currency: body.currency,
      orderDesc,
      customerDetails: body.customerDetails,
      cardDetails: body.cardDetails,
      clientOrderId: Date.now(),
      customerIp: getCustomerIp(request),
      recurringSchedule,
    });

    if (subscriptionItems.length === 1) {
      const { product } = subscriptionItems[0];

      if (!product?.subscription) {
        return NextResponse.json(
          { error: "Subscription configuration is missing." },
          { status: 400 },
        );
      }

      const subscription = await createStoredSubscription({
        productId: product.id,
        subscriptionName: product.subscription.subscriptionName,
        originalTransactionId: result.transactionId,
        netvalveSubscriptionId: result.subscriptionId,
        amount: product.price,
        currency: product.currency,
        recurringPeriodDays: product.subscription.recurringPeriodDays,
        customerEmail: body.customerDetails.customerEmail,
        recurringSchedule,
      });

      return NextResponse.json({
        ...result,
        subscriptionId: subscription.id,
        netvalveSubscriptionId: result.subscriptionId,
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to process payment.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
