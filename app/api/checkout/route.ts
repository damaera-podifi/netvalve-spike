import { NextResponse } from "next/server";
import {
  processSale,
  type CardDetails,
  type CheckoutItem,
  type CustomerDetails,
} from "@/lib/netvalve";

type CheckoutRequestBody = {
  amount: number;
  currency: string;
  customerDetails: CustomerDetails;
  cardDetails: CardDetails;
  items: CheckoutItem[];
};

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

    const orderDesc = body.items
      .map((item) => `${item.name} x${item.quantity}`)
      .join(", ");

    const result = await processSale({
      amount: body.amount,
      currency: body.currency,
      orderDesc,
      customerDetails: body.customerDetails,
      cardDetails: body.cardDetails,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to process payment.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
