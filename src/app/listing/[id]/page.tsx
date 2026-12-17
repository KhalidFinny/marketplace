import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ListingDetail } from "@/features/marketplace/components/detail/listing-detail";
import { UUID_PATTERN } from "@/features/marketplace/lib/listing";
import { getListingById } from "@/features/marketplace/lib/listings";
import { isSellerOnboardingComplete } from "@/features/marketplace/lib/stripe";

export const dynamic = "force-dynamic";

const getListing = cache(getListingById);

type ListingPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: ListingPageProps): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();
  const listing = await getListing(id);
  if (!listing) notFound();
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    openGraph: {
      title: listing.title,
      description: listing.description.slice(0, 160),
      images: [listing.image_url],
    },
  };
}

export default async function ListingPage({ params }: ListingPageProps) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();
  const listing = await getListing(id);
  if (!listing) notFound();
  const canPurchase =
    listing.status === "available" ? await isSellerOnboardingComplete(listing.seller_email) : false;
  return <ListingDetail listing={listing} canPurchase={canPurchase} />;
}
