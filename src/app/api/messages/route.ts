import { NextResponse } from "next/server";
import { sendSellerMessageEmail } from "@/features/marketplace/lib/email";
import { UUID_PATTERN } from "@/features/marketplace/lib/listing";
import { supabase } from "@/shared/lib/supabase";
import { isValidEmail, MESSAGE_MAX_LENGTH } from "@/shared/lib/validation";

export const dynamic = "force-dynamic";

function invalidRequest() {
  return NextResponse.json({ error: "Could not send your message. Try again." }, { status: 400 });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidRequest();
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return invalidRequest();
  }

  const { listingId, buyerEmail, message } = body as Record<string, unknown>;
  if (typeof listingId !== "string" || !UUID_PATTERN.test(listingId)) {
    return invalidRequest();
  }
  if (buyerEmail !== undefined && buyerEmail !== null && buyerEmail !== "") {
    if (typeof buyerEmail !== "string" || !isValidEmail(buyerEmail)) {
      return invalidRequest();
    }
  }
  if (typeof message !== "string") {
    return invalidRequest();
  }

  const trimmedEmail =
    typeof buyerEmail === "string" && buyerEmail.trim() ? buyerEmail.trim() : null;
  const trimmedMessage = message.trim();
  if (trimmedMessage.length === 0 || trimmedMessage.length > MESSAGE_MAX_LENGTH) {
    return invalidRequest();
  }

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, title, price, category, location, description, created_at, seller_email")
    .eq("id", listingId)
    .maybeSingle();

  if (listingError) {
    console.error("Failed to load listing for message", listingError);
    return NextResponse.json({ error: "Could not send your message. Try again." }, { status: 500 });
  }
  if (!listing) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  const { error: insertError } = await supabase.from("messages").insert({
    listing_id: listing.id,
    buyer_email: trimmedEmail,
    seller_email: listing.seller_email,
    message: trimmedMessage,
  });

  if (insertError) {
    console.error("Failed to save message", insertError);
    return NextResponse.json({ error: "Could not send your message. Try again." }, { status: 500 });
  }

  const baseUrl = (
    process.env.NEXTAUTH_URL?.trim() ||
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    new URL(request.url).origin
  ).replace(/\/+$/, "");

  await sendSellerMessageEmail({
    listingTitle: listing.title,
    listingPrice: listing.price,
    listingCategory: listing.category,
    listingLocation: listing.location,
    listingDescription: listing.description,
    listingCreatedAt: listing.created_at,
    listingUrl: `${baseUrl}/listing/${listing.id}`,
    sellerEmail: listing.seller_email,
    buyerEmail: trimmedEmail,
    message: trimmedMessage,
  });

  return NextResponse.json({ ok: true });
}
