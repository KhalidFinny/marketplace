import { CheckCircle2, ChevronLeft, Clock, PackageCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OrderAutoRedirect } from "@/features/marketplace/components/orders/auto-redirect";
import { UUID_PATTERN } from "@/features/marketplace/lib/listing";
import {
  confirmCheckoutSessionForListing,
  hasStripeConfig,
  hasSupabaseAdminConfig,
  isCheckoutSessionId,
} from "@/features/marketplace/lib/stripe";
import { Button } from "@/shared/components/ui/button";
import { formatPrice } from "@/shared/lib/format";

export const metadata: Metadata = {
  title: "Order confirmation",
};

export const dynamic = "force-dynamic";

type OrderSuccessPageProps = {
  searchParams: Promise<{
    session_id?: string | string[];
    listing_id?: string | string[];
  }>;
};

type PageState =
  | {
      kind: "confirmed";
      order: {
        id: string;
        listingId: string;
        listingTitle: string;
        amountTotalCents: number;
        platformFeeCents: number;
        buyerEmail: string | null;
      };
    }
  | { kind: "pending" | "invalid" | "not-configured" | "error" };

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

async function loadOrderState(sessionId: string, listingId: string): Promise<PageState> {
  if (!isCheckoutSessionId(sessionId) || !UUID_PATTERN.test(listingId)) {
    return { kind: "invalid" };
  }
  if (!hasStripeConfig() || !hasSupabaseAdminConfig()) {
    return { kind: "not-configured" };
  }

  try {
    const result = await confirmCheckoutSessionForListing(sessionId, listingId);
    if (!result) return { kind: "pending" };
    return {
      kind: "confirmed",
      order: {
        id: result.order.id,
        listingId: result.listing.id,
        listingTitle: result.listing.title,
        amountTotalCents: result.order.amount_total_cents,
        platformFeeCents: result.order.platform_fee_cents,
        buyerEmail: result.order.buyer_email,
      },
    };
  } catch (error) {
    console.error("Failed to confirm order", error);
    return { kind: "error" };
  }
}

export default async function OrderSuccessPage({ searchParams }: OrderSuccessPageProps) {
  const params = await searchParams;
  const sessionId = firstParam(params.session_id).trim();
  const listingId = firstParam(params.listing_id).trim();
  const state = await loadOrderState(sessionId, listingId);

  const isConfirmed = state.kind === "confirmed";
  const title = isConfirmed
    ? "Payment confirmed"
    : state.kind === "not-configured"
      ? "Payments are not configured yet"
      : state.kind === "pending"
        ? "Payment is still processing"
        : "Could not confirm this order";
  const description = isConfirmed
    ? "Your order is complete, the listing is marked as Sold, and the seller has been paid."
    : state.kind === "not-configured"
      ? "Add the Stripe and Supabase server environment variables, then reload this page."
      : state.kind === "pending"
        ? "Stripe has not confirmed the payment yet. Refresh this page in a moment."
        : "The payment session could not be verified. Return to the listing and try again.";

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1 rounded-control py-1.5 pr-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <section className="mt-6 rounded-card border border-border bg-surface p-5 sm:p-7">
        <div
          className={
            isConfirmed
              ? "flex h-11 w-11 items-center justify-center rounded-control bg-success-soft text-success"
              : "flex h-11 w-11 items-center justify-center rounded-control bg-primary-soft text-primary"
          }
        >
          {isConfirmed ? (
            <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Clock aria-hidden="true" className="h-5 w-5" />
          )}
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>

        {state.kind === "confirmed" ? (
          <div className="mt-5 rounded-card border border-border bg-background p-4">
            <div className="flex items-start gap-2.5">
              <PackageCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{state.order.listingTitle}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Order {state.order.id.slice(0, 8).toUpperCase()} · Sold
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Amount paid</dt>
                <dd className="font-semibold tabular-nums text-foreground">
                  {formatPrice(state.order.amountTotalCents / 100)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Marketplace fee</dt>
                <dd className="font-medium tabular-nums text-foreground">
                  {formatPrice(state.order.platformFeeCents / 100)}
                </dd>
              </div>
              {state.order.buyerEmail ? (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Receipt email</dt>
                  <dd className="break-all text-right font-medium text-foreground">
                    {state.order.buyerEmail}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {state.kind === "confirmed" ? (
            <>
              <OrderAutoRedirect href={`/listing/${state.order.listingId}`} />
              <Button asChild>
                <Link href={`/listing/${state.order.listingId}`}>View listing</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/">Browse Marketplace</Link>
              </Button>
            </>
          ) : (
            <Button asChild variant="secondary">
              <Link href="/">Back to Marketplace</Link>
            </Button>
          )}
        </div>
        {state.kind === "confirmed" ? (
          <p role="status" className="mt-3 text-xs text-muted-foreground">
            Redirecting to the listing...
          </p>
        ) : null}
      </section>
    </main>
  );
}
