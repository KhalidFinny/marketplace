import { NextResponse } from "next/server";
import { UUID_PATTERN } from "@/features/marketplace/lib/listing";
import {
  calculatePlatformFee,
  getBaseUrl,
  getSellerAccountByEmail,
  getStripe,
  getSupabaseAdmin,
  hasStripeConfig,
  hasSupabaseAdminConfig,
  toCents,
  updateSellerAccountFromStripe,
} from "@/features/marketplace/lib/stripe";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  const listingId = (body as Record<string, unknown>).listingId;
  if (typeof listingId !== "string" || !UUID_PATTERN.test(listingId)) {
    return NextResponse.json({ error: "Listing not found." }, { status: 400 });
  }

  const providedIdempotencyKey = request.headers.get("idempotency-key")?.trim();
  if (providedIdempotencyKey && !UUID_PATTERN.test(providedIdempotencyKey)) {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }
  const idempotencyKey = providedIdempotencyKey ?? crypto.randomUUID();

  if (!hasStripeConfig() || !hasSupabaseAdminConfig()) {
    return NextResponse.json({ error: "Stripe payments are not configured yet." }, { status: 503 });
  }

  try {
    const admin = getSupabaseAdmin();
    const { data: listing, error: listingError } = await admin
      .from("listings")
      .select("id, title, price, seller_email, status")
      .eq("id", listingId)
      .maybeSingle();

    if (listingError) throw listingError;
    if (!listing) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }
    if (listing.status === "sold") {
      return NextResponse.json({ error: "This listing is already sold." }, { status: 409 });
    }

    const stripe = getStripe();
    const sellerAccount = await getSellerAccountByEmail(listing.seller_email);
    if (!sellerAccount) {
      return NextResponse.json(
        { error: "This seller has not connected Stripe yet." },
        { status: 409 },
      );
    }

    const account = await stripe.accounts.retrieve(sellerAccount.stripe_account_id);
    const syncedAccount = await updateSellerAccountFromStripe(account);
    if (
      !account.charges_enabled ||
      !account.details_submitted ||
      !syncedAccount?.onboarding_complete
    ) {
      return NextResponse.json(
        { error: "This seller has not finished Stripe onboarding yet." },
        { status: 409 },
      );
    }

    const unitAmount = toCents(Number(listing.price));
    if (!Number.isSafeInteger(unitAmount) || unitAmount <= 0) {
      throw new Error("Listing has an invalid price.");
    }

    const applicationFeeAmount = calculatePlatformFee(unitAmount);
    const baseUrl = getBaseUrl(request);
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "usd",
              unit_amount: unitAmount,
              product_data: { name: listing.title },
            },
            quantity: 1,
          },
        ],
        payment_intent_data: {
          application_fee_amount: applicationFeeAmount,
        },
        metadata: {
          listing_id: listing.id,
        },
        success_url: `${baseUrl}/orders/success?session_id={CHECKOUT_SESSION_ID}&listing_id=${listing.id}`,
        cancel_url: `${baseUrl}/listing/${listing.id}?checkout=canceled`,
      },
      {
        stripeAccount: sellerAccount.stripe_account_id,
        idempotencyKey: `checkout:${listing.id}:${idempotencyKey}`,
      },
    );

    if (!session.url) {
      throw new Error("Stripe Checkout did not return a URL.");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Failed to create Stripe Checkout session", error);
    return NextResponse.json({ error: "Could not start checkout. Try again." }, { status: 500 });
  }
}
