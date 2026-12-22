import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "missing_signature" }, { status: 400 });
  }

  const payload = await req.text();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderNumber = session.metadata?.order_number;

    if (!orderNumber) {
      console.error(
        "Checkout session completed with no order_number metadata:",
        session.id,
      );
      return NextResponse.json({ received: true });
    }

    // In this Stripe API version, the collected shipping address lives
    // under collected_information.shipping_details (properly typed by the
    // SDK). Falling back to customer_details.address covers the (unlikely)
    // case where a session was created without shipping_address_collection
    // and only a billing/customer address was captured.
    const customerDetails = session.customer_details;
    const shippingDetails =
      session.collected_information?.shipping_details ??
      (customerDetails?.address
        ? { name: customerDetails.name, address: customerDetails.address }
        : null);
    const billingDetails = customerDetails?.address
      ? { name: customerDetails.name, address: customerDetails.address }
      : null;

    const { error } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        email: customerDetails?.email ?? null,
        phone: customerDetails?.phone ?? null,
        shipping: shippingDetails
          ? {
              name: shippingDetails.name ?? null,
              line1: shippingDetails.address?.line1 ?? null,
              line2: shippingDetails.address?.line2 ?? null,
              city: shippingDetails.address?.city ?? null,
              state: shippingDetails.address?.state ?? null,
              postal_code: shippingDetails.address?.postal_code ?? null,
              country: shippingDetails.address?.country ?? null,
            }
          : null,
        billing: billingDetails
          ? {
              name: billingDetails.name ?? null,
              line1: billingDetails.address?.line1 ?? null,
              line2: billingDetails.address?.line2 ?? null,
              city: billingDetails.address?.city ?? null,
              state: billingDetails.address?.state ?? null,
              postal_code: billingDetails.address?.postal_code ?? null,
              country: billingDetails.address?.country ?? null,
            }
          : null,
        amount_total: session.amount_total ?? 0,
        stripe_session_id: session.id,
        updated_at: new Date().toISOString(),
      })
      .eq("order_number", orderNumber);

    if (error) {
      console.error("Supabase order update error:", error);
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderNumber = session.metadata?.order_number;

    if (!orderNumber) {
      console.error(
        "Checkout session expired with no order_number metadata:",
        session.id,
      );
      return NextResponse.json({ received: true });
    }

    const { error } = await supabaseAdmin
      .from("orders")
      .update({
        status: "cancelled",
        stripe_session_id: session.id,
        updated_at: new Date().toISOString(),
      })
      .eq("order_number", orderNumber)
      .eq("status", "pending");

    if (error) {
      console.error("Supabase order cancellation error:", error);
    }
  }

  return NextResponse.json({ received: true });
}
