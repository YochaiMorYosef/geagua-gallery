"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/components/store/cart-store";

export function ClearCart() {
  const clear = useCart((s) => s.clear);
  useEffect(() => clear(), [clear]);
  return null;
}

export function RefreshWhilePending() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 2500);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
