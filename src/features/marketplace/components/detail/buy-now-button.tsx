"use client";

import { CreditCard, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/shared/components/ui/button";

export function BuyNowButton({ listingId }: { listingId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  async function handleClick() {
    setIsLoading(true);
    setError(null);
    const idempotencyKey = idempotencyKeyRef.current ?? crypto.randomUUID();
    idempotencyKeyRef.current = idempotencyKey;
    try {
      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({ listingId }),
      });
      const data = (await response.json().catch(() => null)) as {
        url?: unknown;
        error?: unknown;
      } | null;
      if (!response.ok || typeof data?.url !== "string") {
        throw new Error(
          typeof data?.error === "string" ? data.error : "Could not start checkout. Try again.",
        );
      }
      window.location.assign(data.url);
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "Could not start checkout. Try again.",
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" size="lg" onClick={handleClick} disabled={isLoading} className="w-full">
        {isLoading ? (
          <>
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            Opening checkout...
          </>
        ) : (
          <>
            <CreditCard aria-hidden="true" className="h-4 w-4" />
            Buy Now
          </>
        )}
      </Button>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
