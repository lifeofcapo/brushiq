import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { computeUnitPriceCents } from "@/lib/products";
import type { CartItem, ShippingDetails } from "@/types";

interface CheckoutBody {
  items: CartItem[];
  shipping: ShippingDetails;
  locale: string;
}

const PRODUCT_LABELS: Record<string, string> = {
  white: "White",
  blue: "Blue",
  black: "Black",
  soft: "Soft bristles",
  medium: "Medium bristles",
  standard: "Standard",
  pro: "Pro (UV case)",
  single: "Single",
  family: "Family pack",
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CheckoutBody;
    const { items, shipping, locale } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "empty_cart" }, { status: 400 });
    }
    if (!shipping?.email || !shipping?.firstName || !shipping?.lastName || !shipping?.phone) {
      return NextResponse.json({ error: "missing_shipping_details" }, { status: 400 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;

    // Recompute prices server-side from the selection only — never trust client-sent prices.
    const line_items = items.map((item) => {
      const unitAmount = computeUnitPriceCents(item.selection);
      const name = [
        "BrushIQ",
        PRODUCT_LABELS[item.selection.color],
        PRODUCT_LABELS[item.selection.bristle],
        PRODUCT_LABELS[item.selection.mode],
        PRODUCT_LABELS[item.selection.pack],
      ].join(" · ");

      return {
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: unitAmount,
          product_data: {
            name,
          },
        },
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      customer_email: shipping.email,
      phone_number_collection: { enabled: false },
      shipping_address_collection: { allowed_countries: ["US", "CA", "GB", "DE", "FR", "ES", "IT", "PT", "PL", "NL", "BE", "AT", "IE"] },
      success_url: `${siteUrl}/${locale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/${locale}/checkout/cancel`,
      metadata: {
        firstName: shipping.firstName,
        lastName: shipping.lastName,
        phone: shipping.phone,
        address: shipping.address,
        city: shipping.city,
        postalCode: shipping.postalCode,
        country: shipping.country,
        locale,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout session error:", err);
    return NextResponse.json({ error: "checkout_failed" }, { status: 500 });
  }
}
