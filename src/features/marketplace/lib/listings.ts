import { supabase } from "@/shared/lib/supabase";
import type { Category } from "./categories";
import type { ListingSort } from "./filters";
import { type CreateListingInput, type Listing, toListing } from "./listing";
import { extractKeywords } from "./search";

export type BrowseListingsOptions = {
  query: string;
  category: Category | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  location?: string | null;
  sort?: ListingSort;
};

export async function browseListings(options: BrowseListingsOptions): Promise<Listing[]> {
  const { data, error } = await supabase.rpc("browse_listings", {
    p_category: options.category,
    p_query: options.query || null,
    p_min_price: options.minPrice ?? null,
    p_max_price: options.maxPrice ?? null,
    p_location: options.location ?? null,
    p_sort: options.sort ?? "newest",
  });

  if (error) {
    console.error("Failed to load listings", error);
    throw new Error("Could not load listings. Try again.");
  }

  return data.map(toListing);
}

export async function getPopularKeywords(): Promise<string[]> {
  const { data, error } = await supabase
    .from("listings")
    .select("title")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    console.error("Failed to load search keywords", error);
    return [];
  }

  return extractKeywords(data.map((listing) => listing.title)).slice(0, 5);
}

export async function getListingLocations(): Promise<string[]> {
  const { data, error } = await supabase.rpc("listing_locations");

  if (error) {
    console.error("Failed to load listing locations", error);
    throw new Error("Could not load locations. Try again.");
  }

  return data ?? [];
}

export async function getListingById(id: string): Promise<Listing | null> {
  const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();

  if (error) {
    console.error("Failed to load listing", error);
    throw new Error("Could not load listing. Try again.");
  }

  return data ? toListing(data) : null;
}

export async function createListing(input: CreateListingInput): Promise<{ id: string }> {
  const [imageUrl, ...imageUrls] = input.imageUrls;
  const { data, error } = await supabase
    .from("listings")
    .insert({
      title: input.title.trim(),
      description: input.description.trim(),
      price: input.price,
      category: input.category,
      seller_email: input.sellerEmail.trim(),
      image_url: imageUrl,
      image_urls: imageUrls,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Failed to publish listing", error);
    throw new Error("Could not publish your listing. Try again.");
  }

  return data;
}
