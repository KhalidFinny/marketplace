"use client";

import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { type DragEvent, useRef, useState } from "react";
import { MAX_LISTING_PHOTOS } from "@/features/marketplace/lib/media";
import { cn } from "@/shared/lib/utils";

type PhotoUploadProps = {
  photos: { previewUrl: string }[];
  error?: string;
  disabled?: boolean;
  onSelect: (files: File[]) => void;
  onRemove: (index: number) => void;
};

export function PhotoUpload({ photos, error, disabled, onSelect, onRemove }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const hasPhotos = photos.length > 0;
  const canAddMore = photos.length < MAX_LISTING_PHOTOS;

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    onSelect(Array.from(files));
  }

  function openPicker() {
    if (!disabled) inputRef.current?.click();
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    handleFiles(event.dataTransfer.files);
  }

  return (
    <div>
      <input
        ref={inputRef}
        id="listing-photos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {hasPhotos ? (
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <div
                key={photo.previewUrl}
                className="relative aspect-[4/3] overflow-hidden rounded-[8px] border border-border bg-background"
              >
                <Image
                  src={photo.previewUrl}
                  alt={`Selected listing photo ${index + 1}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  disabled={disabled}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-foreground shadow-sm transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:opacity-60"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            ))}
            {canAddMore ? (
              <button
                type="button"
                onClick={openPicker}
                disabled={disabled}
                aria-label="Add more photos"
                className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-[8px] border border-dashed border-border bg-background/60 text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ImagePlus aria-hidden="true" className="h-5 w-5" />
                <span className="text-xs font-medium">Add</span>
              </button>
            ) : null}
          </div>
          <p className="text-[13px] text-muted-foreground">
            {photos.length} of {MAX_LISTING_PHOTOS} photos. The first photo is the cover.
          </p>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={openPicker}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          aria-describedby={error ? "listing-photo-error" : undefined}
          className={cn(
            "flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-border bg-background/60 px-6 py-6 text-center transition-colors hover:border-primary/50 hover:bg-primary-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-60",
            isDragging && "border-primary bg-primary-soft/40",
          )}
        >
          <ImagePlus aria-hidden="true" className="h-7 w-7 text-muted-foreground" />
          <span className="text-base font-semibold text-foreground">Add photos</span>
          <span className="max-w-xs text-[13px] text-muted-foreground">
            Drag and drop or click to upload up to {MAX_LISTING_PHOTOS} images. JPEG, PNG, or WebP
            up to 10 MB each.
          </span>
        </button>
      )}

      {error ? (
        <p id="listing-photo-error" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
