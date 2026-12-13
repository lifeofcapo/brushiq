import Stripe from "stripe";

// Falls back to a placeholder at build time so route collection doesn't fail
// when STRIPE_SECRET_KEY hasn't been set yet; real calls will fail clearly
// until a real key is provided in the environment.
export const stripe = new Stripe(
  process.env.STRIPE_SECRET_KEY || "sk_test_placeholder",
  {
    apiVersion: "2026-11-18.endive",
  },
);
