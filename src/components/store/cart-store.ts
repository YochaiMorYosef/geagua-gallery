"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine { productId: string; quantity: number }

interface CartState {
  lines: CartLine[];
  open: boolean;
  add: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (productId, qty = 1) =>
        set((s) => {
          const ex = s.lines.find((l) => l.productId === productId);
          const lines = ex
            ? s.lines.map((l) => (l.productId === productId ? { ...l, quantity: l.quantity + qty } : l))
            : [...s.lines, { productId, quantity: qty }];
          return { lines, open: true };
        }),
      setQty: (productId, qty) =>
        set((s) => ({ lines: qty <= 0 ? s.lines.filter((l) => l.productId !== productId) : s.lines.map((l) => (l.productId === productId ? { ...l, quantity: qty } : l)) })),
      remove: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "gg-cart", partialize: (s) => ({ lines: s.lines }) },
  ),
);
