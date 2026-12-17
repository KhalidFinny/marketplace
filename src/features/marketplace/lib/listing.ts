import { isValidEmail } from "@/shared/lib/validation";
import { type Category, isCategory } from "./categories";

export type ListingStatus = "available" | "sold";

export type Listing = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: Category;
  seller_email: string;
  image_url: string;
  image_urls: string[];
  images: string[];
  location: string;
  status: ListingStatus;
  created_at: string;
  updated_at: string;
};

export type ListingRow = Omit<Listing, "price" | "category" | "images" | "status"> & {
  price: number | string;
  category: string;
  image_urls?: string[] | null;
  status?: string | null;
};

export function toListing(row: ListingRow): Listing {
  const price = Number(row.price);
  if (!Number.isFinite(price) || !isCategory(row.category)) {
    throw new Error("Received an invalid listing row from Supabase");
  }
  const extraImages = Array.isArray(row.image_urls)
    ? row.image_urls.filter(
        (url): url is string => typeof url === "string" && url.trim().length > 0,
      )
    : [];
  return {
    ...row,
    image_urls: extraImages,
    images: Array.from(new Set([row.image_url, ...extraImages])),
    status: row.status === "sold" ? "sold" : "available",
    price,
    category: row.category,
  };
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 2000;
export const PRICE_MAX = 999999.99;

export type ListingFormValues = {
  title: string;
  category: string;
  price: string;
  sellerEmail: string;
  description: string;
};

export type ListingFormErrors = Partial<Record<keyof ListingFormValues | "photo", string>>;

export type ListingInput = {
  title: string;
  description: string;
  price: number;
  category: Category;
  sellerEmail: string;
};

export type CreateListingInput = ListingInput & { imageUrls: string[] };

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

export function validateListingForm(
  values: ListingFormValues,
  hasPhoto: boolean,
): { errors: ListingFormErrors; input: ListingInput | null } {
  const errors: ListingFormErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const sellerEmail = values.sellerEmail.trim();
  const rawPrice = values.price.trim();

  if (title.length < 3) {
    errors.title = "Title must be at least 3 characters.";
  } else if (title.length > TITLE_MAX_LENGTH) {
    errors.title = `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  const category = isCategory(values.category) ? values.category : null;
  if (!category) {
    errors.category = "Choose a category.";
  }

  const price = Number(rawPrice);
  if (!rawPrice) {
    errors.price = "Enter a price.";
  } else if (!PRICE_PATTERN.test(rawPrice) || !Number.isFinite(price)) {
    errors.price = "Use a number with up to 2 decimal places.";
  } else if (price <= 0) {
    errors.price = "Price must be greater than 0.";
  } else if (price > PRICE_MAX) {
    errors.price = "Price must be under $1,000,000.";
  }

  if (!sellerEmail) {
    errors.sellerEmail = "Enter your email.";
  } else if (!isValidEmail(sellerEmail)) {
    errors.sellerEmail = "Enter a valid email address.";
  }

  if (description.length === 0) {
    errors.description = "Add a description.";
  } else if (description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`;
  }

  if (!hasPhoto) {
    errors.photo = "Add a photo for your listing.";
  }

  if (Object.keys(errors).length > 0 || !category) {
    return { errors, input: null };
  }

  return {
    errors,
    input: {
      title,
      description,
      price,
      category,
      sellerEmail,
    },
  };
}
