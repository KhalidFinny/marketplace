import { NextResponse } from "next/server";
import { CATEGORIES, categoryToSlug } from "@/features/marketplace/lib/categories";
import { browseListings } from "@/features/marketplace/lib/listings";
import { extractKeywords } from "@/features/marketplace/lib/search";

export const dynamic = "force-dynamic";

type Suggestion = {
  label: string;
  value: string;
  kind: "keyword" | "category" | "listing";
  categorySlug?: string;
};

export async function GET(request: Request) {
  const rawQuery = new URL(request.url).searchParams.get("q") ?? "";
  const query = rawQuery.trim().slice(0, 100);

  try {
    const listings = await browseListings({ query, category: null });
    const suggestions: Suggestion[] = [];
    const seen = new Set<string>();
    const push = (suggestion: Suggestion) => {
      const key = `${suggestion.kind}:${suggestion.value.toLowerCase()}`;
      if (seen.has(key) || suggestions.length >= 6) return;
      seen.add(key);
      suggestions.push(suggestion);
    };

    const keywords = extractKeywords(listings.map((listing) => listing.title));

    if (!query) {
      for (const keyword of keywords.slice(0, 6)) {
        push({ label: keyword, value: keyword, kind: "keyword" });
      }
      return NextResponse.json({ suggestions });
    }

    const lower = query.toLowerCase();
    for (const keyword of keywords.filter((word) => word.includes(lower)).slice(0, 3)) {
      push({ label: keyword, value: keyword, kind: "keyword" });
    }
    for (const category of CATEGORIES.filter((item) => item.toLowerCase().includes(lower)).slice(
      0,
      2,
    )) {
      push({
        label: category,
        value: category,
        kind: "category",
        categorySlug: categoryToSlug(category),
      });
    }
    for (const listing of listings.slice(0, 2)) {
      push({ label: listing.title, value: listing.title, kind: "listing" });
    }
    if (suggestions.length === 0) {
      push({ label: query, value: query, kind: "keyword" });
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Failed to load search suggestions", error);
    return NextResponse.json({ suggestions: [] });
  }
}
