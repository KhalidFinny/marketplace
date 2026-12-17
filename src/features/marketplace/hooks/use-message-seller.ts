"use client";

import { type FormEvent, useState } from "react";
import { sendMessage } from "@/features/marketplace/lib/messages";
import { MESSAGE_MAX_LENGTH } from "@/shared/lib/validation";

export type MessageFormErrors = {
  message?: string;
};

export function useMessageSeller({ listingId }: { listingId: string }) {
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<MessageFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  function updateMessage(value: string) {
    setMessage(value);
    setErrors((current) => (current.message ? { ...current, message: undefined } : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    const nextErrors: MessageFormErrors = {};

    if (trimmedMessage.length === 0) {
      nextErrors.message = "Write a message for the seller.";
    } else if (trimmedMessage.length > MESSAGE_MAX_LENGTH) {
      nextErrors.message = `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await sendMessage({ listingId, message: trimmedMessage });
      setIsSent(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not send your message. Try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function reset() {
    setIsSent(false);
    setMessage("");
    setErrors({});
    setSubmitError(null);
  }

  return {
    message,
    errors,
    submitError,
    isSubmitting,
    isSent,
    updateMessage,
    handleSubmit,
    reset,
  };
}
