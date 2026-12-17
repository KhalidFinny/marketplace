"use client";

import { CreditCard, Loader2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

export function ConnectStripeForm({ initialEmail = "" }: { initialEmail?: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Enter your seller email.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/stripe/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = (await response.json().catch(() => null)) as {
        url?: unknown;
        error?: unknown;
      } | null;
      if (!response.ok || typeof data?.url !== "string") {
        throw new Error(
          typeof data?.error === "string"
            ? data.error
            : "Could not start Stripe onboarding. Try again.",
        );
      }
      window.location.assign(data.url);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not start Stripe onboarding. Try again.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-card border border-border bg-surface p-5 sm:p-6"
    >
      <label htmlFor="connect-email" className="block text-sm font-medium text-foreground">
        Seller email
      </label>
      <Input
        id="connect-email"
        name="email"
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          if (error) setError(null);
        }}
        placeholder="you@example.com"
        autoComplete="email"
        maxLength={254}
        disabled={isSubmitting}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "connect-email-error" : "connect-email-hint"}
        className="mt-1.5"
      />
      <p id="connect-email-hint" className="mt-1.5 text-[13px] text-muted-foreground">
        Use the same email you entered when creating your listings.
      </p>
      {error ? (
        <p id="connect-email-error" role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-4 w-full">
        {isSubmitting ? (
          <>
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
            Opening Stripe...
          </>
        ) : (
          <>
            <CreditCard aria-hidden="true" className="h-4 w-4" />
            Connect with Stripe
          </>
        )}
      </Button>
    </form>
  );
}
