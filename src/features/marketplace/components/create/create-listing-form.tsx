"use client";

import { Loader2 } from "lucide-react";
import { useCreateListing } from "@/features/marketplace/hooks/use-create-listing";
import { CATEGORIES } from "@/features/marketplace/lib/categories";
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH } from "@/features/marketplace/lib/listing";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/textarea";
import { FormField } from "./form-field";
import { ListingPreview } from "./listing-preview";
import { PhotoUpload } from "./photo-upload";

export function CreateListingForm() {
  const {
    values,
    photos,
    errors,
    submitError,
    isSubmitting,
    setField,
    selectPhotos,
    removePhoto,
    handleSubmit,
  } = useCreateListing();

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start"
    >
      <div className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-5">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-foreground">Photos</span>
            <PhotoUpload
              photos={photos}
              error={errors.photo}
              disabled={isSubmitting}
              onSelect={selectPhotos}
              onRemove={removePhoto}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <FormField label="Title" htmlFor="listing-title" error={errors.title}>
              <Input
                id="listing-title"
                name="title"
                value={values.title}
                onChange={(event) => setField("title", event.target.value)}
                placeholder="What are you selling?"
                maxLength={TITLE_MAX_LENGTH}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "listing-title-error" : undefined}
              />
            </FormField>

            <FormField label="Category" htmlFor="listing-category" error={errors.category}>
              <Select
                value={values.category}
                onValueChange={(value) => setField("category", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="listing-category"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "listing-category-error" : undefined}
                >
                  <SelectValue placeholder="Choose a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Price" htmlFor="listing-price" error={errors.price}>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-muted-foreground"
                >
                  $
                </span>
                <Input
                  id="listing-price"
                  name="price"
                  value={values.price}
                  onChange={(event) => setField("price", event.target.value.replace(/[^\d.]/g, ""))}
                  placeholder="0.00"
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={9}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? "listing-price-error" : undefined}
                  className="pl-7"
                />
              </div>
            </FormField>

            <FormField label="Email" htmlFor="listing-email" error={errors.sellerEmail}>
              <Input
                id="listing-email"
                name="email"
                type="email"
                value={values.sellerEmail}
                onChange={(event) => setField("sellerEmail", event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={254}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.sellerEmail)}
                aria-describedby={errors.sellerEmail ? "listing-email-error" : undefined}
              />
            </FormField>

            <div className="lg:col-span-2">
              <FormField
                label="Description"
                htmlFor="listing-description"
                error={errors.description}
              >
                <Textarea
                  id="listing-description"
                  name="description"
                  value={values.description}
                  onChange={(event) => setField("description", event.target.value)}
                  placeholder="Condition, pickup details, anything else a buyer should know."
                  rows={5}
                  maxLength={DESCRIPTION_MAX_LENGTH}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? "listing-description-error" : undefined}
                />
              </FormField>
            </div>
          </div>

          {submitError ? (
            <div
              role="alert"
              className="rounded-control border border-destructive/30 bg-destructive-soft px-3.5 py-3 text-sm text-destructive"
            >
              {submitError}
            </div>
          ) : null}

          <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                Publishing listing...
              </>
            ) : (
              "Publish listing"
            )}
          </Button>
        </div>
      </div>

      <div className="hidden lg:sticky lg:top-24 lg:block">
        <ListingPreview values={values} previewUrls={photos.map((photo) => photo.previewUrl)} />
      </div>
    </form>
  );
}
