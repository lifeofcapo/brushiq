"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { CartItem, ProductSelection } from "@/types";
import { computeUnitPriceCents, selectionToId } from "@/lib/products";
import { computeAccessoryPriceCents } from "@/lib/accessories";

interface CartState {
  items: CartItem[];
  /** Add (or increment) the configurable BrushIQ toothbrush. */
  addItem: (selection: ProductSelection, quantity?: number) => void;
  /** Add (or increment) a standalone accessory/"compliment" product. */
  addAccessory: (accessoryId: string, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  totalCents: () => number;
  totalQuantity: () => number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function migrateLegacyItem(item: any): CartItem {
  // Pre-"compliments" carts stored { id: color, selection: { color }, ... }
  // with no `kind` field, and the plain color as the id.
  if (item.kind === "brush" || item.kind === "accessory") return item;
  return {
    id: `brush-${item.id}`,
    kind: "brush",
    selection: item.selection,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
  };
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (selection, quantity = 1) => {
        const id = `brush-${selectionToId(selection)}`;
        const unitPriceCents = computeUnitPriceCents(selection);
        set((state) => {
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === id ? { ...i, quantity: i.quantity + quantity } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { id, kind: "brush", selection, quantity, unitPriceCents },
            ],
          };
        });
      },
      addAccessory: (accessoryId, quantity = 1) => {
        const id = `accessory-${accessoryId}`;
        const unitPriceCents = computeAccessoryPriceCents(accessoryId);
        set((state) => {
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === id ? { ...i, quantity: i.quantity + quantity } : i,
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { id, kind: "accessory", accessoryId, quantity, unitPriceCents },
            ],
          };
        });
      },
      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.id === id ? { ...i, quantity } : i))
            .filter((i) => i.quantity > 0),
        })),
      clear: () => set({ items: [] }),
      totalCents: () =>
        get().items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0),
      totalQuantity: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "brushiq-cart",
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persistedState) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const state = persistedState as any;
        if (state?.items) {
          state.items = state.items.map(migrateLegacyItem);
        }
        return state;
      },
    },
  ),
);
