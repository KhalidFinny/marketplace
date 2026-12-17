export type SendMessageInput = {
  listingId: string;
  message: string;
};

export async function sendMessage(input: SendMessageInput): Promise<void> {
  let response: Response;
  try {
    response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch (error) {
    console.error("Failed to send message", error);
    throw new Error("Could not send your message. Try again.");
  }

  if (!response.ok) {
    console.error("Failed to send message", response.status);
    throw new Error("Could not send your message. Try again.");
  }
}
