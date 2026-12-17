import { CreditCard, Plus, Store } from "lucide-react";
import Link from "next/link";
import { Button } from "@/shared/components/ui/button";

export function MarketplaceHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-control px-1 py-1 text-[17px] font-extrabold leading-none tracking-[0.02em] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Store aria-hidden="true" className="h-[18px] w-[18px] text-primary" />
          MARKETPLACE
        </Link>
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="secondary"
            size="icon"
            className="sm:hidden"
            aria-label="Connect with Stripe"
          >
            <Link href="/connect">
              <CreditCard aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary" className="hidden h-11 px-3.5 sm:inline-flex sm:px-4">
            <Link href="/connect">Connect with Stripe</Link>
          </Button>
          <Button asChild className="h-11 px-3.5 sm:px-4">
            <Link href="/create">
              <Plus aria-hidden="true" className="h-4 w-4" />
              Create listing
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
