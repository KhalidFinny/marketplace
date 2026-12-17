import { NextResponse } from "next/server";
import type Stripe from "stripe";
import {
  getStripe,
  hasStripeConfig,
  hasSupabaseAdminConfig,
  recordPaidOrder,
  updateSellerAccountFromStripe,
} from "@/features/marketplace/lib/stripe";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!hasStripeConfig() || !hasSupabaseAdminConfig() || !signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed", error);
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    if (event.type === "account.updated") {
      await updateSellerAccountFromStripe(event.data.object);
    } else if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      if (!event.account) {
        return NextResponse.json(
          { error: "Missing connected account on Checkout event." },
          { status: 400 },
        );
      }
      await recordPaidOrder({
        session: event.data.object,
        stripeAccountId: event.account,
      });
    }
  } catch (error) {
    console.error("Stripe webhook handling failed", error);
    return NextResponse.json({ error: "Webhook handler failed." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
