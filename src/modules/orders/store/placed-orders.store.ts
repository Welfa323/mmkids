"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, OrderStatus } from "../types";

/** Commandes passées pendant la démo (navigateur) — s'ajoutent à l'historique fictif */
interface PlacedOrdersState {
  orders: Order[];
  add: (o: Order) => void;
  update: (id: string, patch: Partial<Order>) => void;
}

const RELEASED: OrderStatus[] = ["annulee", "echec_paiement", "remboursee"];

/** Une commande annulée ou remboursée libère ses points, son bon d'achat et son code */
export const countsAsUsed = (o: Order) => !RELEASED.includes(o.status);

export const usePlacedOrders = create<PlacedOrdersState>()(
  persist(
    (set) => ({
      orders: [],
      add: (o) => set((s) => ({ orders: [o, ...s.orders] })),
      update: (id, patch) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
    }),
    { name: "mmk-placed-orders", skipHydration: true },
  ),
);
