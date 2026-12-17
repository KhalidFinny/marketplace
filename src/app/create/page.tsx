import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CreateListingForm } from "@/features/marketplace/components/create/create-listing-form";

export const metadata: Metadata = {
  title: "Create listing",
};

export default function CreateListingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1 rounded-control py-1.5 pr-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        Back to Marketplace
      </Link>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Create new listing
      </h1>
      <div className="mt-6">
        <CreateListingForm />
      </div>
    </main>
  );
}
