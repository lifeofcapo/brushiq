import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { computeUnitPriceCents } from "@/lib/products";
import {
  computeAccessoryPriceCents,
  getAccessoryById,
} from "@/lib/accessories";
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

const ACCESSORY_LABELS: Record<string, string> = {
  "tongue-care-set": "Tongue Care Set",
  "hydroxyapatite-toothpaste": "Hydroxyapatite Toothpaste",
  "cool-peppermint-mouthwash": "Mouthwash · Cool Peppermint",
  "pure-mint-mouth-spray": "Mint Mouth Spray · Pure Mint",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALL_SUPPORTED_SHIPPING_COUNTRIES = [
  "AD",
  "AE",
  "AF",
  "AG",
  "AI",
  "AL",
  "AM",
  "AO",
  "AQ",
  "AR",
  "AT",
  "AU",
  "AW",
  "AX",
  "AZ",
  "BA",
  "BB",
  "BD",
  "BE",
  "BF",
  "BG",
  "BH",
  "BI",
  "BJ",
  "BL",
  "BM",
  "BN",
  "BO",
  "BQ",
  "BR",
  "BS",
  "BT",
  "BV",
  "BW",
  "BY",
  "BZ",
  "CA",
  "CD",
  "CF",
  "CG",
  "CH",
  "CI",
  "CK",
  "CL",
  "CM",
  "CN",
  "CO",
  "CR",
  "CV",
  "CW",
  "CY",
  "CZ",
  "DE",
  "DJ",
  "DK",
  "DM",
  "DO",
  "DZ",
  "EC",
  "EE",
  "EG",
  "EH",
  "ER",
  "ES",
  "ET",
  "FI",
  "FJ",
  "FK",
  "FO",
  "FR",
  "GA",
  "GB",
  "GD",
  "GE",
  "GF",
  "GG",
  "GH",
  "GI",
  "GL",
  "GM",
  "GN",
  "GP",
  "GQ",
  "GR",
  "GS",
  "GT",
  "GU",
  "GW",
  "GY",
  "HK",
  "HN",
  "HR",
  "HT",
  "HU",
  "ID",
  "IE",
  "IL",
  "IM",
  "IN",
  "IO",
  "IQ",
  "IS",
  "IT",
  "JE",
  "JM",
  "JO",
  "JP",
  "KE",
  "KG",
  "KH",
  "KI",
  "KM",
  "KN",
  "KR",
  "KW",
  "KY",
  "KZ",
  "LA",
  "LB",
  "LC",
  "LI",
  "LK",
  "LR",
  "LS",
  "LT",
  "LU",
  "LV",
  "LY",
  "MA",
  "MC",
  "MD",
  "ME",
  "MF",
  "MG",
  "MK",
  "ML",
  "MM",
  "MN",
  "MO",
  "MQ",
  "MR",
  "MS",
  "MT",
  "MU",
  "MV",
  "MW",
  "MX",
  "MY",
  "MZ",
  "NA",
  "NC",
  "NE",
  "NG",
  "NI",
  "NL",
  "NO",
  "NP",
  "NR",
  "NU",
  "NZ",
  "OM",
  "PA",
  "PE",
  "PF",
  "PG",
  "PH",
  "PK",
  "PL",
  "PM",
  "PN",
  "PR",
  "PS",
  "PT",
  "PY",
  "QA",
  "RE",
  "RO",
  "RS",
  "RU",
  "RW",
  "SA",
  "SB",
  "SC",
  "SD",
  "SE",
  "SG",
  "SH",
  "SI",
  "SJ",
  "SK",
  "SL",
  "SM",
  "SN",
  "SO",
  "SR",
  "SS",
  "ST",
  "SV",
  "SX",
  "SZ",
  "TC",
  "TD",
  "TF",
  "TG",
  "TH",
  "TJ",
  "TK",
  "TL",
  "TM",
  "TN",
  "TO",
  "TR",
  "TT",
  "TV",
  "TW",
  "TZ",
  "UA",
  "UG",
  "US",
  "UY",
  "UZ",
  "VA",
  "VC",
  "VE",
  "VG",
  "VN",
  "VU",
  "WF",
  "WS",
  "YE",
  "YT",
  "ZA",
  "ZM",
  "ZW",
] as const;

const CHECKOUT_SESSION_LIFETIME_MINUTES = 60;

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

    // Create the order up front as "pending" so it already exists if the
    // customer revisits the tracking page before the webhook fires, then
    // the webhook flips it to "paid" once Stripe confirms payment (or to
    // "cancelled" if the session expires unpaid — see /api/webhook).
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

    const expiresAt =
      Math.floor(Date.now() / 1000) + CHECKOUT_SESSION_LIFETIME_MINUTES * 60;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      excluded_payment_method_types: ["paypal"],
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
