import { NextResponse } from "next/server";
import {
  getBaseUrl,
  getSellerAccountByEmail,
  getStripe,
  hasStripeConfig,
  hasSupabaseAdminConfig,
  normalizeEmail,
  updateSellerAccountFromStripe,
  upsertSellerAccount,
} from "@/features/marketplace/lib/stripe";
import { isValidEmail } from "@/shared/lib/validation";

export const dynamic = "force-dynamic";

function invalidEmailResponse() {
  return NextResponse.json({ error: "Enter a valid seller email." }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidEmailResponse();
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalidEmailResponse();
  }

  const rawEmail = (body as Record<string, unknown>).email;
  if (typeof rawEmail !== "string" || !isValidEmail(rawEmail.trim())) {
    return invalidEmailResponse();
  }

  if (!hasStripeConfig() || !hasSupabaseAdminConfig()) {
    return NextResponse.json({ error: "Stripe payments are not configured yet." }, { status: 503 });
  }

  const email = normalizeEmail(rawEmail);

  try {
    const stripe = getStripe();
    let account = await getSellerAccountByEmail(email);
    let stripeAccountId: string;

    if (!account) {
      const platformAccount = await stripe.accounts.retrieve(null);
      const sellerCountry =
        process.env.STRIPE_CONNECT_COUNTRY?.trim() || platformAccount.country || "US";
      const createdAccount = await stripe.v2.core.accounts.create({
        contact_email: email,
        identity: { country: sellerCountry },
        dashboard: "full",
        configuration: {
          merchant: {
            capabilities: {
              card_payments: { requested: true },
            },
          },
        },
        defaults: {
          responsibilities: {
            fees_collector: "stripe",
            losses_collector: "stripe",
          },
        },
        include: ["configuration.merchant", "defaults"],
      });
      stripeAccountId = createdAccount.id;
      account = await upsertSellerAccount({
        sellerEmail: email,
        stripeAccountId: createdAccount.id,
        chargesEnabled: false,
        detailsSubmitted: false,
      });
    } else {
      stripeAccountId = account.stripe_account_id;
      const existingAccount = await stripe.accounts.retrieve(stripeAccountId);
      account = (await updateSellerAccountFromStripe(existingAccount)) ?? account;
    }

    if (account.charges_enabled && account.details_submitted) {
      return NextResponse.json({
        url: `/connect/return?account=${encodeURIComponent(stripeAccountId)}`,
      });
    }

    const baseUrl = getBaseUrl(request);
    const accountLink = await stripe.v2.core.accountLinks.create({
      account: stripeAccountId,
      use_case: {
        type: "account_onboarding",
        account_onboarding: {
          refresh_url: `${baseUrl}/connect?email=${encodeURIComponent(email)}&refresh=1`,
          return_url: `${baseUrl}/connect/return?account=${encodeURIComponent(stripeAccountId)}`,
        },
      },
    });

    return NextResponse.json({ url: accountLink.url });
  } catch (error) {
    console.error("Failed to start Stripe onboarding", error);
    return NextResponse.json(
      {
        error:
          "Could not start Stripe onboarding. Check that Stripe Connect is enabled and try again.",
      },
      { status: 500 },
    );
  }
}
