"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  type ListingFormErrors,
  type ListingFormValues,
  validateListingForm,
} from "@/features/marketplace/lib/listing";
import { createListing } from "@/features/marketplace/lib/listings";
import {
  MAX_LISTING_PHOTOS,
  uploadListingImage,
  validateImageFile,
} from "@/features/marketplace/lib/media";

const INITIAL_VALUES: ListingFormValues = {
  title: "",
  category: "",
  price: "",
  sellerEmail: "",
  description: "",
};

export type SelectedPhoto = {
  file: File;
  previewUrl: string;
};

export function useCreateListing() {
  const router = useRouter();
  const [values, setValues] = useState<ListingFormValues>(INITIAL_VALUES);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [errors, setErrors] = useState<ListingFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const photosRef = useRef<SelectedPhoto[]>([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      for (const photo of photosRef.current) URL.revokeObjectURL(photo.previewUrl);
    };
  }, []);

  function clearFieldError(field: keyof ListingFormErrors) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function setField<K extends keyof ListingFormValues>(field: K, value: ListingFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
  }

  function selectPhotos(files: File[]) {
    if (files.length === 0) return;
    if (photos.length >= MAX_LISTING_PHOTOS) {
      setErrors((current) => ({
        ...current,
        photo: `You can add up to ${MAX_LISTING_PHOTOS} photos.`,
      }));
      return;
    }
    if (photos.length + files.length > MAX_LISTING_PHOTOS) {
      setErrors((current) => ({
        ...current,
        photo: `You can add up to ${MAX_LISTING_PHOTOS} photos. Choose fewer files.`,
      }));
      return;
    }
    for (const file of files) {
      const fileError = validateImageFile(file);
      if (fileError) {
        setErrors((current) => ({ ...current, photo: `${file.name}: ${fileError}` }));
        return;
      }
    }
    const nextPhotos = files.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPhotos((current) => [...current, ...nextPhotos]);
    clearFieldError("photo");
  }

  function removePhoto(index: number) {
    setPhotos((current) => {
      const removed = current[index];
      if (!removed) return current;
      URL.revokeObjectURL(removed.previewUrl);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
    clearFieldError("photo");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    const { errors: nextErrors, input } = validateListingForm(values, photos.length > 0);
    setErrors(nextErrors);
    if (!input || photos.length === 0) return;

    setIsSubmitting(true);
    try {
      const imageUrls = await Promise.all(photos.map((photo) => uploadListingImage(photo.file)));
      const created = await createListing({ ...input, imageUrls });
      router.push(`/listing/${created.id}`);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not publish your listing. Try again.",
      );
      setIsSubmitting(false);
    }
  }

  return {
    values,
    photos,
    errors,
    submitError,
    isSubmitting,
    setField,
    selectPhotos,
    removePhoto,
    handleSubmit,
  };
}
