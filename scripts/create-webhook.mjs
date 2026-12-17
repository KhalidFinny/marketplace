import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
if (!stripeSecretKey) {
  throw new Error("Set STRIPE_SECRET_KEY before registering the webhook.");
}

const appUrl = (process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
if (!appUrl.startsWith("https://")) {
  throw new Error(
    "Pass your public app URL, for example: node --env-file=.env.local scripts/create-webhook.mjs https://your-app.example.com",
  );
}

const stripe = new Stripe(stripeSecretKey);
const endpoint = await stripe.webhookEndpoints.create({
  url: `${appUrl}/api/stripe/webhook`,
  connect: true,
  enabled_events: [
    "checkout.session.completed",
    "checkout.session.async_payment_succeeded",
    "account.updated",
  ],
});

console.log("Webhook endpoint:", endpoint.url);
console.log("Signing secret:", endpoint.secret);
