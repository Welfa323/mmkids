"use client";

import { useMemo } from "react";
import { useCart } from "../store/cart.store";
import { computeCart } from "../services/cart-pricing";
import { useAuth } from "@/modules/customer/store/auth.store";
import { useLoyaltyPoints } from "@/modules/customer/hooks/use-loyalty-points";
import { countsAsUsed, usePlacedOrders } from "@/modules/orders/store/placed-orders.store";

export function useCartSummary() {
  const { lines, promoCode, voucherCode, usePoints, zoneId, mode, relayId } = useCart();
  const user = useAuth((s) => s.user);
  const placed = usePlacedOrders((s) => s.orders);
  const availablePoints = useLoyaltyPoints();
  return useMemo(() => {
    const past = placed.filter(countsAsUsed);
    const mine = past.filter((o) => o.customerId === (user?.id ?? "guest"));
    return computeCart(lines, {
      promoCode,
      voucherCode,
      usePoints,
      availablePoints,
      zoneId,
      mode,
      relayId,
      customer: {
        isFirstOrder: (user?.ordersCount ?? 0) + mine.length === 0,
        totalSpent: user?.totalSpent ?? 0,
        usedCodes: mine.flatMap((o) => o.promoCode ?? []),
      },
      usedVouchers: past.flatMap((o) => o.voucherCode ?? []),
    });
  }, [lines, promoCode, voucherCode, usePoints, availablePoints, zoneId, mode, relayId, user, placed]);
}

export function useCartCount() {
  return useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
}
