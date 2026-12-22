export type ColorOptionId = "white" | "pink" | "sky" | "green";

export interface ProductSelection {
  color: ColorOptionId;
}

export type CartItemKind = "brush" | "accessory";

export interface CartItem {
  id: string;
  kind: CartItemKind;
  /** Present when kind === "brush". */
  selection?: ProductSelection;
  /** Present when kind === "accessory" — see AccessoryId in lib/accessories.ts. */
  accessoryId?: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Order {
  order_number: string;
  status: "pending" | "paid" | "cancelled";
  items: CartItem[];
  order_note: string | null;
  email: string | null;
  phone: string | null;
  shipping: {
    name?: string | null;
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;

  billing: {
    name?: string | null;
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
  amount_total: number;
  currency: string;
  stripe_session_id: string | null;
  created_at: string;
  updated_at: string;
}
