import { NextResponse } from "next/server";
import {
  cancelStoredSubscription,
  listStoredSubscriptions,
} from "@/lib/subscription-store";

export async function GET() {
  try {
    const subscriptions = await listStoredSubscriptions();
    return NextResponse.json({ subscriptions });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load subscriptions.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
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

    const subscription = await cancelStoredSubscription(body.subscriptionId);

    if (!subscription) {
      return NextResponse.json(
        { error: "Subscription not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(subscription);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to cancel subscription.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
