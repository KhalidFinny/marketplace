import { formatPrice } from "@/shared/lib/format";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 8000;
const FONT_STACK = "'Figtree', 'Helvetica Neue', Helvetica, Arial, sans-serif";

export type SellerMessageEmailInput = {
  listingTitle: string;
  listingPrice: number;
  listingCategory: string;
  listingLocation: string;
  listingDescription: string;
  listingCreatedAt: string;
  listingUrl: string;
  sellerEmail: string;
  buyerEmail: string | null;
  message: string;
};

export type BuiltSellerMessageEmail = {
  subject: string;
  text: string;
  html: string;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function singleLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function excerpt(value: string, maxLength: number): string {
  const text = singleLine(value);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

function formatListedDate(raw: string): string | null {
  if (!raw.trim()) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function parseSender(raw: string): { name: string; email: string } | null {
  const trimmed = raw.trim();
  const named = trimmed.match(/^(.*?)\s*<([^<>\s]+)>$/);
  const name = named?.[1]?.trim() || process.env.EMAIL_FROM_NAME?.trim() || "Marketplace";
  const email = (named?.[2] ?? trimmed).trim();
  return email ? { name, email } : null;
}

export function buildSellerMessageEmail(input: SellerMessageEmailInput): BuiltSellerMessageEmail {
  const title = singleLine(input.listingTitle).slice(0, 120);
  const category = singleLine(input.listingCategory).slice(0, 80);
  const location = singleLine(input.listingLocation).slice(0, 120);
  const description = excerpt(input.listingDescription, 180);
  const listedDate = formatListedDate(input.listingCreatedAt);
  const sellerEmail = singleLine(input.sellerEmail);
  const buyerEmail = input.buyerEmail ? singleLine(input.buyerEmail) : null;
  const subject = `New message about ${title}`;
  const price = formatPrice(input.listingPrice);
  const replySubject = encodeURIComponent(`Re: ${title}`);
  const preheader = buyerEmail
    ? `New message from ${buyerEmail} about ${title}`
    : `New message about ${title}`;

  const metaParts = [location, listedDate ? `Listed ${listedDate}` : null].filter(
    (part): part is string => Boolean(part),
  );
  const metaText = metaParts.join(" · ");
  const messageSender = buyerEmail ?? "Anonymous buyer";

  const text = [
    "New message about your listing",
    "",
    `${title}${category ? ` · ${category}` : ""} · ${price}`,
    ...(metaText ? [metaText] : []),
    ...(description ? ["", description] : []),
    "",
    `From: ${messageSender}`,
    "",
    "Message:",
    input.message,
    "",
    ...(buyerEmail ? [`Reply to ${buyerEmail} to continue the conversation.`] : []),
    `View listing: ${input.listingUrl}`,
    "",
    `Seller: ${sellerEmail}`,
  ].join("\n");

  const metaHtml = metaParts.length
    ? `<p style="margin:6px 0 0;font-family:${FONT_STACK};font-size:13px;line-height:1.45;color:#6b5a5d;">${metaParts.map(escapeHtml).join(" &middot; ")}</p>`
    : "";

  const descriptionHtml = description
    ? `<p style="margin:8px 0 0;font-family:${FONT_STACK};font-size:13.5px;line-height:1.5;color:#6b5a5d;">${escapeHtml(description)}</p>`
    : "";

  const replyHtml = buyerEmail
    ? `<p style="margin:14px 0 0;font-family:${FONT_STACK};font-size:13px;line-height:1.5;color:#6b5a5d;">Or <a href="mailto:${escapeHtml(buyerEmail)}?subject=${replySubject}" style="color:#c0262f;font-weight:600;text-decoration:underline;">reply to ${escapeHtml(buyerEmail)}</a> directly.</p>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f7f3f3;color:#241417;font-family:${FONT_STACK};-webkit-text-size-adjust:100%;">
  <div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;background-color:#f7f3f3;border-collapse:collapse;">
    <tr>
      <td align="center" style="padding:20px 12px;">
        <table role="presentation" width="600" border="0" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #ead9dc;border-radius:12px;border-collapse:separate;overflow:hidden;">
          <tr>
            <td bgcolor="#c0262f" style="background-color:#c0262f;padding:16px 24px;border-radius:12px 12px 0 0;">
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">
                <tr>
                  <td style="font-family:${FONT_STACK};font-size:16px;font-weight:800;line-height:1.2;letter-spacing:0.02em;color:#ffffff;">Marketplace</td>
                  <td align="right" style="font-family:${FONT_STACK};font-size:12.5px;font-weight:600;line-height:1.2;color:#fbe9ea;">New message</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 24px 20px;font-family:${FONT_STACK};color:#241417;">
              <h1 style="margin:0;font-family:${FONT_STACK};font-size:22px;font-weight:700;line-height:1.25;letter-spacing:-0.01em;color:#241417;">New message about your listing</h1>

              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;margin-top:16px;background-color:#f7f3f3;border:1px solid #ead9dc;border-radius:10px;border-collapse:separate;">
                <tr>
                  <td style="padding:14px 16px;font-family:${FONT_STACK};">
                    ${category ? `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background-color:#fbe9ea;color:#7a1723;font-size:12px;font-weight:600;line-height:1.3;">${escapeHtml(category)}</span>` : ""}
                    <p style="margin:8px 0 0;font-family:${FONT_STACK};font-size:17px;font-weight:650;line-height:1.35;color:#241417;">${escapeHtml(title)}</p>
                    <p style="margin:3px 0 0;font-family:${FONT_STACK};font-size:15px;font-weight:700;line-height:1.35;color:#241417;">${escapeHtml(price)}</p>
                    ${metaHtml}
                    ${descriptionHtml}
                  </td>
                </tr>
              </table>

              <p style="margin:20px 0 6px;font-family:${FONT_STACK};font-size:12.5px;line-height:1.5;color:#6b5a5d;">Message from <strong style="color:#241417;font-weight:650;">${escapeHtml(messageSender)}</strong></p>
              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;background-color:#fbf7f7;border:1px solid #ead9dc;border-left:3px solid #c0262f;border-radius:8px;border-collapse:separate;">
                <tr>
                  <td style="padding:14px 16px;">
                    <p style="margin:0;font-family:${FONT_STACK};font-size:15px;line-height:1.6;color:#241417;white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(input.message)}</p>
                  </td>
                </tr>
              </table>

              <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin-top:20px;border-collapse:separate;">
                <tr>
                  <td bgcolor="#c0262f" style="border-radius:8px;background-color:#c0262f;">
                    <a href="${escapeHtml(input.listingUrl)}" style="display:inline-block;padding:13px 22px;font-family:${FONT_STACK};font-size:14px;font-weight:700;line-height:1.2;color:#ffffff;text-decoration:none;border-radius:8px;">View listing</a>
                  </td>
                </tr>
              </table>
              ${replyHtml}

              <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="width:100%;margin-top:22px;border-top:1px solid #ead9dc;border-collapse:collapse;">
                <tr>
                  <td style="padding-top:14px;font-family:${FONT_STACK};font-size:12.5px;line-height:1.5;color:#6b5a5d;">
                    <strong style="color:#241417;font-weight:650;">Seller:</strong>
                    <a href="mailto:${escapeHtml(sellerEmail)}" style="color:#c0262f;text-decoration:underline;">${escapeHtml(sellerEmail)}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:8px;font-family:${FONT_STACK};font-size:12px;line-height:1.55;color:#6b5a5d;">You received this email because someone messaged your listing on Marketplace.</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
}

export async function sendSellerMessageEmail(input: SellerMessageEmailInput): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    console.warn("Seller notification skipped: BREVO_API_KEY is not configured.");
    return false;
  }

  const recipient = singleLine(input.sellerEmail);
  if (!recipient) {
    console.warn("Seller notification skipped: listing has no seller email.");
    return false;
  }

  const sender = parseSender(process.env.EMAIL_FROM ?? "");
  if (!sender) {
    console.warn("Seller notification skipped: EMAIL_FROM is not configured.");
    return false;
  }

  const email = buildSellerMessageEmail(input);
  const buyerEmail = input.buyerEmail ? singleLine(input.buyerEmail) : null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const payload: Record<string, unknown> = {
      sender,
      to: [{ email: recipient }],
      subject: email.subject,
      textContent: email.text,
      htmlContent: email.html,
    };
    if (buyerEmail) {
      payload.replyTo = { email: buyerEmail };
    }

    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error(
        `Brevo rejected seller notification (${response.status}): ${detail.slice(0, 300)}`,
      );
      return false;
    }

    const data = (await response.json().catch(() => null)) as { messageId?: string } | null;
    console.info("Seller notification sent:", data?.messageId ?? "accepted");
    return true;
  } catch (error) {
    console.error("Failed to send seller notification email", error);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
