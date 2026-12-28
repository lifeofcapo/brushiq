import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { computeUnitPriceCents } from "@/lib/products";
import {
  computeAccessoryPriceCents,
  getAccessoryById,
} from "@/lib/accessories";
import { generateOrderNumber, ORDER_NOTE_FIELD_KEY } from "@/lib/order";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { CartItem } from "@/types";
import {
  COLOR_LABELS,
  ACCESSORY_LABELS,
  EMAIL_RE,
  ALL_SUPPORTED_SHIPPING_COUNTRIES,
  CHECKOUT_SESSION_LIFETIME_MINUTES,
} from "@/lib/consts";
interface CheckoutBody {
  items: CartItem[];
  email?: string | null;
  locale: string;
}
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as CheckoutBody;
    const { items, email, locale } = body;
    if (!items || items.length === 0) {
      return NextResponse.json({ error: "empty_cart" }, { status: 400 });
    }
    if (email && !EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: "invalid_email" }, { status: 400 });
    }
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
    // Recompute prices server-side from the catalog only — never trust
    // client-sent prices, whatever kind of item it is.
    let amountTotal = 0;
    const line_items = items.map((item) => {
      if (item.kind === "accessory" && item.accessoryId) {
        if (!getAccessoryById(item.accessoryId)) {
          throw new Error(`unknown_accessory:${item.accessoryId}`);
        }
        const unitAmount = computeAccessoryPriceCents(item.accessoryId);
        amountTotal += unitAmount * item.quantity;
        const name = ACCESSORY_LABELS[item.accessoryId] ?? item.accessoryId;
        return {
          quantity: item.quantity,
          price_data: {
            currency: "usd",
            unit_amount: unitAmount,
            product_data: { name },
          },
        };
      }
      if (!item.selection) {
        throw new Error("missing_selection");
      }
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
    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      order_number: orderNumber,
      status: "pending",
      items,
      order_note: null,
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
    const expiresAt =
      Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_LIFETIME_MINUTES * 60;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      managed_payments: { enabled: false },
      excluded_payment_method_types: ["paypal"],
      branding_settings: {
        button_color: "#2563EB",
        background_color: "#FFFFFF",
        font_family: "inter",
        border_style: "rounded",
        display_name: "BrushIQ",
      },
      customer_email: email || undefined,
      phone_number_collection: { enabled: true },
      billing_address_collection: "required",
      shipping_address_collection: {
        allowed_countries: [...ALL_SUPPORTED_SHIPPING_COUNTRIES],
      },
      custom_text: {
        shipping_address: {
          message:
            "Please enter the exact address you'd like your order delivered to — apartment/unit number, street, city and postal code.",
        },
      },
      // Optional note field, collected on Stripe's own page instead of ours
      // — read back out in /api/webhook and saved as the order's note.
      custom_fields: [
        {
          key: ORDER_NOTE_FIELD_KEY,
          label: {
            type: "custom",
            custom:
              "Order note (optional) — delivery instructions, gift message, etc.",
          },
          type: "text",
          optional: true,
          text: { maximum_length: 255 },
        },
      ],
      expires_at: expiresAt,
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
