export type ColorOptionId = "white" | "blue" | "black";
export type BristleOptionId = "soft" | "medium";
export type ModeOptionId = "standard" | "pro";
export type PackOptionId = "single" | "family";

export interface ProductSelection {
  color: ColorOptionId;
  bristle: BristleOptionId;
  mode: ModeOptionId;
  pack: PackOptionId;
}

export interface CartItem {
  id: string; // derived from selection
  selection: ProductSelection;
  quantity: number;
  unitPriceCents: number;
}

export interface ShippingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  orderNote?: string;
}
