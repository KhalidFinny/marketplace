import { supabase } from "@/shared/lib/supabase";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_LISTING_PHOTOS = 8;
const MAX_DIMENSION = 1600;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.has(file.type)) {
    return "Choose a JPEG, PNG, or WebP image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 10 MB or smaller.";
  }
  return null;
}

async function resizeImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Could not read that image. Choose a different JPEG, PNG, or WebP file.");
  }

  try {
    if (bitmap.width < 1 || bitmap.height < 1) {
      throw new Error("Could not read that image. Choose a different JPEG, PNG, or WebP file.");
    }
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Could not process that image. Try again.");
    }
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.85);
    });
    if (!blob) {
      throw new Error("Could not process that image. Try again.");
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

export async function uploadListingImage(file: File): Promise<string> {
  const fileError = validateImageFile(file);
  if (fileError) {
    throw new Error(fileError);
  }

  const blob = await resizeImage(file);
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from("listing-images").upload(path, blob, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    console.error("Failed to upload listing image", error);
    throw new Error("Could not upload your photo. Try again.");
  }

  const { data } = supabase.storage.from("listing-images").getPublicUrl(path);
  return data.publicUrl;
}
