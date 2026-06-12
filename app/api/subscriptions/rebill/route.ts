import { NextResponse } from "next/server";
import { processRebill } from "@/lib/netvalve";
import {
  getStoredSubscription,
  recordStoredRebill,
} from "@/lib/subscription-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      subscriptionId?: string;
    };

    if (!body.subscriptionId) {
      return NextResponse.json(
        { error: "subscriptionId is required." },
        { status: 400 },
      );
    }

    const subscription = await getStoredSubscription(body.subscriptionId);

    if (!subscription) {
      return NextResponse.json(
        { error: "Subscription not found." },
        { status: 404 },
      );
    }

    if (subscription.status !== "active") {
      return NextResponse.json(
        { error: "Only active subscriptions can be rebilled." },
        { status: 400 },
      );
    }

    const result = await processRebill({
      transactionId: subscription.originalTransactionId,
      amount: subscription.amount,
      currency: subscription.currency,
      orderDesc: `${subscription.subscriptionName} rebill`,
    });

    const updated = await recordStoredRebill({
      id: subscription.id,
      transactionId: result.transactionId,
    });

    return NextResponse.json({
      ...result,
      subscription: updated,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to process rebill.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
