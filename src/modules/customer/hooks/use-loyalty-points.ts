"use client";

import { countsAsUsed, usePlacedOrders } from "@/modules/orders/store/placed-orders.store";
import { useAuth } from "../store/auth.store";

/** Solde de points du client connecté, déduction faite des points dépensés (rendus si la commande est annulée) */
export function useLoyaltyPoints(): number {
  const user = useAuth((s) => s.user);
  const spent = usePlacedOrders((s) => s.orders.reduce((n, o) => (o.customerId === user?.id && countsAsUsed(o) ? n + (o.pointsUsed ?? 0) : n), 0));
  return user ? Math.max(0, user.points - spent) : 0;
}
