import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { computeUnitPriceCents } from "@/lib/products";
import { generateOrderNumber } from "@/lib/order";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { CartItem } from "@/types";

interface CheckoutBody {
  items: CartItem[];
  orderNote?: string;
  email?: string | null;
  locale: string;
}

const COLOR_LABELS: Record<string, string> = {
  white: "Pearl White",
  pink: "Blossom Pink",
  sky: "Sky Blue",
  green: "Deep Teal",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CheckoutBody;
    const { items, orderNote, email, locale } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "empty_cart" }, { status: 400 });
    }
    if (email && !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: "invalid_email" }, { status: 400 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;

    // Recompute prices server-side from the selection only — never trust
    // client-sent prices.
    let amountTotal = 0;
    const line_items = items.map((item) => {
      const unitAmount = computeUnitPriceCents(item.selection);
      amountTotal += unitAmount * item.quantity;
      const name = `BrushIQ · ${COLOR_LABELS[item.selection.color] ?? item.selection.color}`;

      return {
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: unitAmount,
          product_data: { name },
        },
      };
    });

    const orderNumber = generateOrderNumber();

    // Create the order up front as "pending" so it already exists if the
    // customer revisits the tracking page before the webhook fires, then
    // the webhook flips it to "paid" once Stripe confirms payment.
    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      order_number: orderNumber,
      status: "pending",
      items,
      order_note: orderNote?.slice(0, 1000) ?? null,
      email: email ?? null,
      amount_total: amountTotal,
      currency: "usd",
    });
    if (insertError) {
      console.error("Supabase order insert error:", insertError);
      return NextResponse.json(
        { error: "order_creation_failed" },
        { status: 500 },
      );
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      customer_email: email || undefined,
      phone_number_collection: { enabled: true },
      shipping_address_collection: {
        allowed_countries: [
          "US",
          "CA",
          "GB",
          "DE",
          "FR",
          "ES",
          "IT",
          "PT",
          "PL",
          "NL",
          "BE",
          "AT",
          "IE",
        ],
      },
      success_url: `${siteUrl}/${locale}/checkout/success?order=${orderNumber}`,
      cancel_url: `${siteUrl}/${locale}/checkout/cancel`,
      metadata: { order_number: orderNumber, locale },
    });

    return NextResponse.json({ url: session.url, orderNumber });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    return NextResponse.json({ error: "checkout_failed" }, { status: 500 });
  }
}
