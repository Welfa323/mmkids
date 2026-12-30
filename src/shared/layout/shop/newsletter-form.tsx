"use client";

import { useState } from "react";
import { toast } from "@/shared/ui/toast";

/** Inscription simulée : aucune adresse n'est enregistrée ni envoyée tant qu'il n'y a pas de serveur */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success("Merci pour votre inscription", { description: "Démo : aucun email ne sera envoyé." });
        setEmail("");
      }}
    >
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Votre email" aria-label="Votre email" className="h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none placeholder:text-ink-500 focus:border-brand-400" />
      <button className="h-11 rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-400">OK</button>
    </form>
  );
}
