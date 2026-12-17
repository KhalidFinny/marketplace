import { CheckCircle2, ChevronLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  getSellerAccountByStripeId,
  getStripe,
  hasStripeConfig,
  hasSupabaseAdminConfig,
  isStripeAccountId,
  updateSellerAccountFromStripe,
} from "@/features/marketplace/lib/stripe";
import { Button } from "@/shared/components/ui/button";

export const metadata: Metadata = {
  title: "Stripe onboarding status",
};

export const dynamic = "force-dynamic";

type ConnectReturnPageProps = {
  searchParams: Promise<{ account?: string | string[] }>;
};

type Status =
  | { state: "complete"; email: string }
  | { state: "pending"; email: string }
  | { state: "invalid" | "not-configured" | "not-found" | "error" };

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

async function loadConnectStatus(accountId: string): Promise<Status> {
  if (!isStripeAccountId(accountId)) return { state: "invalid" };
  if (!hasStripeConfig() || !hasSupabaseAdminConfig()) return { state: "not-configured" };

  try {
    const savedAccount = await getSellerAccountByStripeId(accountId);
    if (!savedAccount) return { state: "not-found" };

    const stripeAccount = await getStripe().accounts.retrieve(accountId);
    const syncedAccount = await updateSellerAccountFromStripe(stripeAccount);
    const email = syncedAccount?.seller_email ?? savedAccount.seller_email;
    const complete = Boolean(syncedAccount?.onboarding_complete);

    return { state: complete ? "complete" : "pending", email };
  } catch (error) {
    console.error("Failed to load Stripe onboarding status", error);
    return { state: "error" };
  }
}

export default async function ConnectReturnPage({ searchParams }: ConnectReturnPageProps) {
  const params = await searchParams;
  const accountId = firstParam(params.account).trim();
  const status = await loadConnectStatus(accountId);

  const isComplete = status.state === "complete";
  const hasEmail = status.state === "complete" || status.state === "pending";
  const title =
    status.state === "complete"
      ? "Stripe connected"
      : status.state === "pending"
        ? "Stripe onboarding is not finished yet"
        : status.state === "not-configured"
          ? "Stripe payments are not configured"
          : status.state === "invalid" || status.state === "not-found"
            ? "Stripe account not found"
            : "Could not check Stripe status";
  const description =
    status.state === "complete"
      ? "Your listings with this seller email now show a Buy Now button, and you receive each sale minus the marketplace fee."
      : status.state === "pending"
        ? "Stripe needs a little more information before your account can accept charges. Continue onboarding to finish."
        : status.state === "not-configured"
          ? "Add the Stripe and Supabase server environment variables, then try connecting again."
          : "Go back to Connect with Stripe and try again.";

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
            isComplete
              ? "flex h-11 w-11 items-center justify-center rounded-control bg-success-soft text-success"
              : "flex h-11 w-11 items-center justify-center rounded-control bg-primary-soft text-primary"
          }
        >
          {isComplete ? (
            <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Clock aria-hidden="true" className="h-5 w-5" />
          )}
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>

        {hasEmail ? (
          <p className="mt-4 rounded-control border border-border bg-background px-3 py-2.5 text-sm text-foreground">
            Seller email: <span className="font-semibold break-all">{status.email}</span>
          </p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2">
          {status.state === "pending" ? (
            <Button asChild>
              <Link href={`/connect?email=${encodeURIComponent(status.email)}&refresh=1`}>
                Continue onboarding
              </Link>
            </Button>
          ) : null}
          {isComplete ? (
            <Button asChild>
              <Link href="/">Browse Marketplace</Link>
            </Button>
          ) : null}
          {!isComplete ? (
            <Button asChild variant="secondary">
              <Link href="/connect">Connect with Stripe</Link>
            </Button>
          ) : null}
        </div>
      </section>
    </main>
  );
}
