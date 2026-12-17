import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import type {
  Database,
  ListingRecord,
  OrderRecord,
  SellerAccountRecord,
} from "@/shared/lib/database.types";
import { isValidEmail } from "@/shared/lib/validation";
import { UUID_PATTERN } from "./listing";

export const PLATFORM_FEE_RATE = 0.1;

let stripeClient: Stripe | null = null;
let supabaseAdmin: SupabaseClient<Database> | null = null;

export function hasStripeConfig(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export function hasSupabaseAdminConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY.");
  }
  stripeClient ??= new Stripe(secretKey);
  return stripeClient;
}

export function getSupabaseAdmin(): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server access is not configured. Set SUPABASE_SERVICE_ROLE_KEY.");
  }
  supabaseAdmin ??= createClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return supabaseAdmin;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isStripeAccountId(value: string): boolean {
  return /^acct_[A-Za-z0-9]+$/.test(value);
}

export function isCheckoutSessionId(value: string): boolean {
  return /^cs_(test|live)_[A-Za-z0-9_-]+$/.test(value) && value.length <= 200;
}

export function getBaseUrl(request?: Request): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.NEXTAUTH_URL?.trim() ||
    process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return request ? new URL(request.url).origin : "http://localhost:3000";
}

export function toCents(price: number): number {
  return Math.round(price * 100);
}

export function calculatePlatformFee(amountCents: number): number {
  return Math.round(amountCents * PLATFORM_FEE_RATE);
}

export async function getSellerAccountByEmail(
  sellerEmail: string,
): Promise<SellerAccountRecord | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("seller_accounts")
    .select("*")
    .eq("seller_email", normalizeEmail(sellerEmail))
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getSellerAccountByStripeId(
  stripeAccountId: string,
): Promise<SellerAccountRecord | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("seller_accounts")
    .select("*")
    .eq("stripe_account_id", stripeAccountId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function upsertSellerAccount(input: {
  sellerEmail: string;
  stripeAccountId: string;
  chargesEnabled: boolean;
  detailsSubmitted: boolean;
}): Promise<SellerAccountRecord> {
  const chargesEnabled = input.chargesEnabled;
  const detailsSubmitted = input.detailsSubmitted;
  const { data, error } = await getSupabaseAdmin()
    .from("seller_accounts")
    .upsert(
      {
        seller_email: normalizeEmail(input.sellerEmail),
        stripe_account_id: input.stripeAccountId,
        charges_enabled: chargesEnabled,
        details_submitted: detailsSubmitted,
        onboarding_complete: chargesEnabled && detailsSubmitted,
      },
      { onConflict: "seller_email" },
    )
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateSellerAccountFromStripe(
  account: Stripe.Account,
): Promise<SellerAccountRecord | null> {
  const chargesEnabled = Boolean(account.charges_enabled);
  const detailsSubmitted = Boolean(account.details_submitted);
  const { data, error } = await getSupabaseAdmin()
    .from("seller_accounts")
    .update({
      charges_enabled: chargesEnabled,
      details_submitted: detailsSubmitted,
      onboarding_complete: chargesEnabled && detailsSubmitted,
    })
    .eq("stripe_account_id", account.id)
    .select("*")
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function isSellerOnboardingComplete(sellerEmail: string): Promise<boolean> {
  if (!hasSupabaseAdminConfig()) return false;

  try {
    const account = await getSellerAccountByEmail(sellerEmail);
    return Boolean(
      account?.charges_enabled && account.details_submitted && account.onboarding_complete,
    );
  } catch (error) {
    console.error("Failed to load seller Stripe status", error);
    return false;
  }
}

async function markListingSold(
  admin: SupabaseClient<Database>,
  listing: ListingRecord,
): Promise<ListingRecord> {
  if (listing.status === "sold") return listing;

  const { data: updatedListing, error } = await admin
    .from("listings")
    .update({ status: "sold" })
    .eq("id", listing.id)
    .select("*")
    .single();

  if (error) throw error;
  return updatedListing;
}

type RecordPaidOrderInput = {
  session: Stripe.Checkout.Session;
  stripeAccountId: string;
  listing?: ListingRecord;
  sellerAccount?: SellerAccountRecord;
  existingOrder?: OrderRecord | null;
};

export async function recordPaidOrder({
  session,
  stripeAccountId,
  listing: preloadedListing,
  sellerAccount: preloadedSellerAccount,
  existingOrder: preloadedExistingOrder,
}: RecordPaidOrderInput): Promise<{ order: OrderRecord; listing: ListingRecord } | null> {
  if (session.payment_status !== "paid") return null;

  const listingId = session.metadata?.listing_id;
  if (!listingId || !UUID_PATTERN.test(listingId)) {
    throw new Error("Stripe Checkout session is missing a valid listing reference.");
  }

  const admin = getSupabaseAdmin();
  let listing = preloadedListing;
  if (!listing) {
    const { data, error } = await admin
      .from("listings")
      .select("*")
      .eq("id", listingId)
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error("Listing for Checkout session was not found.");
    listing = data;
  }
  if (listing.id !== listingId) {
    throw new Error("Checkout session listing does not match the loaded listing.");
  }

  const sellerAccount =
    preloadedSellerAccount ?? (await getSellerAccountByEmail(listing.seller_email));
  if (!sellerAccount || sellerAccount.stripe_account_id !== stripeAccountId) {
    throw new Error("Checkout session account does not match the listing seller.");
  }

  const amountTotal = session.amount_total ?? 0;
  if (!Number.isSafeInteger(amountTotal) || amountTotal <= 0) {
    throw new Error("Stripe Checkout session has an invalid amount.");
  }

  const rawCurrency = session.currency?.toLowerCase() ?? "";
  const currency = /^[a-z]{3}$/.test(rawCurrency) ? rawCurrency : "usd";
  const paymentIntent = session.payment_intent;
  const paymentIntentId =
    typeof paymentIntent === "string" ? paymentIntent : (paymentIntent?.id ?? null);
  const rawBuyerEmail = session.customer_details?.email?.trim() ?? null;
  const buyerEmail = rawBuyerEmail && isValidEmail(rawBuyerEmail) ? rawBuyerEmail : null;

  let order = preloadedExistingOrder;
  if (order === undefined) {
    const { data: existingOrder, error: existingOrderError } = await admin
      .from("orders")
      .select("*")
      .eq("stripe_session_id", session.id)
      .maybeSingle();

    if (existingOrderError) throw existingOrderError;
    order = existingOrder;
  }

  if (!order) {
    const { data: insertedOrder, error: insertError } = await admin
      .from("orders")
      .insert({
        listing_id: listing.id,
        seller_email: listing.seller_email,
        seller_stripe_account_id: sellerAccount.stripe_account_id,
        stripe_session_id: session.id,
        stripe_payment_intent_id: paymentIntentId,
        buyer_email: buyerEmail,
        amount_total_cents: amountTotal,
        platform_fee_cents: calculatePlatformFee(amountTotal),
        currency,
        status: "paid",
      })
      .select("*")
      .single();

    if (insertError) {
      if (insertError.code !== "23505") throw insertError;
      const { data: retryOrder, error: retryError } = await admin
        .from("orders")
        .select("*")
        .eq("stripe_session_id", session.id)
        .maybeSingle();
      if (retryError) throw retryError;
      if (!retryOrder) throw insertError;
      order = retryOrder;
    } else {
      order = insertedOrder;
    }
  }

  return { order, listing: await markListingSold(admin, listing) };
}

export async function confirmCheckoutSessionForListing(
  sessionId: string,
  listingId: string,
): Promise<{ order: OrderRecord; listing: ListingRecord } | null> {
  if (!isCheckoutSessionId(sessionId) || !UUID_PATTERN.test(listingId)) return null;

  const admin = getSupabaseAdmin();
  const [orderResult, listingResult] = await Promise.all([
    admin.from("orders").select("*").eq("stripe_session_id", sessionId).maybeSingle(),
    admin.from("listings").select("*").eq("id", listingId).maybeSingle(),
  ]);

  if (orderResult.error) throw orderResult.error;
  if (listingResult.error) throw listingResult.error;

  const listing = listingResult.data;
  if (!listing) return null;

  const existingOrder = orderResult.data;
  if (existingOrder) {
    if (existingOrder.listing_id !== listing.id) return null;
    return { order: existingOrder, listing: await markListingSold(admin, listing) };
  }

  const sellerAccount = await getSellerAccountByEmail(listing.seller_email);
  if (!sellerAccount) return null;

  const session = await getStripe().checkout.sessions.retrieve(
    sessionId,
    {},
    { stripeAccount: sellerAccount.stripe_account_id },
  );
  if (session.metadata?.listing_id !== listing.id) return null;

  return recordPaidOrder({
    session,
    stripeAccountId: sellerAccount.stripe_account_id,
    listing,
    sellerAccount,
    existingOrder: null,
  });
}
