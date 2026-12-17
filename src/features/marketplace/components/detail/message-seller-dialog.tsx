"use client";

import { CheckCircle2, Loader2, MessageCircle, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { FormField } from "@/features/marketplace/components/create/form-field";
import { useMessageSeller } from "@/features/marketplace/hooks/use-message-seller";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { MESSAGE_MAX_LENGTH } from "@/shared/lib/validation";

export function MessageSellerDialog({
  listingId,
  sellerEmail,
  buttonVariant = "primary",
}: {
  listingId: string;
  sellerEmail: string;
  buttonVariant?: "primary" | "secondary";
}) {
  const { message, errors, submitError, isSubmitting, isSent, updateMessage, handleSubmit, reset } =
    useMessageSeller({ listingId });
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isSent && dialogRef.current?.open) {
      dialogRef.current.close();
    }
  }, [isSent]);

  function openDialog() {
    if (isSent) reset();
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    window.requestAnimationFrame(() => {
      dialog.querySelector<HTMLTextAreaElement>("#buyer-message")?.focus();
    });
  }

  return (
    <div>
      {isSent ? (
        <div className="rounded-control border border-success-border bg-success-soft px-3 py-2.5">
          <div className="flex gap-2">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <div>
              <p className="text-sm font-semibold text-success">Message sent</p>
              <p className="mt-0.5 text-xs leading-relaxed text-foreground/90">
                Your message was saved for {sellerEmail}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openDialog}
            className="mt-1.5 rounded-control px-1 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            Send another message
          </button>
        </div>
      ) : (
        <Button type="button" variant={buttonVariant} onClick={openDialog} className="w-full">
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          Message seller
        </Button>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="message-seller-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-card border border-border bg-surface p-0 text-foreground"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            dialogRef.current?.close();
          }
        }}
      >
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="message-seller-title"
                className="text-lg font-bold tracking-tight text-foreground"
              >
                Message seller
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Send a direct message about this listing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <FormField label="Message" htmlFor="buyer-message" error={errors.message}>
              <Textarea
                id="buyer-message"
                name="message"
                value={message}
                onChange={(event) => updateMessage(event.target.value)}
                placeholder="Is this still available?"
                rows={4}
                maxLength={MESSAGE_MAX_LENGTH}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "buyer-message-error" : undefined}
              />
            </FormField>

            {submitError ? (
              <div
                role="alert"
                className="rounded-control border border-destructive/30 bg-destructive-soft px-3.5 py-3 text-sm text-destructive"
              >
                {submitError}
              </div>
            ) : null}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => dialogRef.current?.close()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send message"
                )}
              </Button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
