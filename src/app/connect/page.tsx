import { CheckCircle2, ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ConnectStripeForm } from "@/features/marketplace/components/connect/connect-stripe-form";
import { PLATFORM_FEE_RATE } from "@/features/marketplace/lib/stripe";

export const metadata: Metadata = {
  title: "Connect with Stripe",
};

type ConnectPageProps = {
  searchParams: Promise<{
    email?: string | string[];
    refresh?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function ConnectPage({ searchParams }: ConnectPageProps) {
  const params = await searchParams;
  const email = firstParam(params.email).trim().slice(0, 254);
  const showRefresh = firstParam(params.refresh) === "1";
  const feePercent = Math.round(PLATFORM_FEE_RATE * 100);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 lg:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1 rounded-control py-1.5 pr-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back to Marketplace
      </Link>

      <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Connect with Stripe
      </h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
        Get paid when buyers purchase your listings. Enter the email on your listings, then finish
        Stripe&apos;s hosted onboarding.
      </p>

      <div className="mt-6 space-y-4">
        {showRefresh ? (
          <div
            role="status"
            className="rounded-card border border-primary-dash bg-primary-soft px-4 py-3 text-sm leading-relaxed text-primary-soft-foreground"
          >
            Your Stripe onboarding was not finished. Enter your seller email again to continue.
          </div>
        ) : null}

        <ConnectStripeForm initialEmail={email} />

        <section className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-foreground">How payouts work</h2>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-foreground/90">
            <li className="flex gap-2.5">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>Complete Stripe onboarding for the email used on your listings.</span>
            </li>
            <li className="flex gap-2.5">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Every listing with that seller email gets a Buy Now button after your account is
                approved for charges.
              </span>
            </li>
            <li className="flex gap-2.5">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                The seller receives the sale amount minus a {feePercent}% marketplace fee, paid out
                by Stripe.
              </span>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
