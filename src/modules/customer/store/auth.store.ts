"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_CUSTOMER, newCustomer, type CustomerProfile } from "../data/customer";

interface AuthState {
  user: CustomerProfile | null;
  /** dernier compte créé dans ce navigateur (retrouvé à la reconnexion) */
  registered: CustomerProfile | null;
  login: (email?: string) => void;
  register: (p: Pick<CustomerProfile, "firstName" | "lastName" | "email" | "phone">) => void;
  logout: () => void;
  update: (patch: Partial<CustomerProfile>) => void;
}

/** Authentification simulée : un compte créé ici se retrouve par son email, tout autre identifiant ouvre le compte de démonstration */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      registered: null,
      login: (email) =>
        set((s) => {
          if (email && s.registered?.email.toLowerCase() === email.trim().toLowerCase()) return { user: s.registered };
          return { user: { ...DEMO_CUSTOMER, email: email && email.includes("@") ? email : DEMO_CUSTOMER.email } };
        }),
      register: (p) => {
        const user = newCustomer(p);
        set({ user, registered: user });
      },
      logout: () => set({ user: null }),
      update: (patch) =>
        set((s) => {
          if (!s.user) return s;
          const user = { ...s.user, ...patch };
          return s.registered?.id === user.id ? { user, registered: user } : { user };
        }),
    }),
    { name: "mmk-auth", skipHydration: true },
  ),
);
