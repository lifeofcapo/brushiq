"use client";

import { useEffect } from "react";
import { useCartStore } from "@/lib/cart-store";

export default function ClearCartOnMount() {
  useEffect(() => {
    useCartStore.getState().clear();
  }, []);

  return null;
}
