"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/shared/lib/utils";

/**
 * Tableau de données. Selon la largeur disponible (et non celle de l'écran), il s'affiche en colonnes
 * ou, quand la place manque, en fiches : chaque cellule reprend alors le titre de sa colonne.
 */
export function Table({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLTableElement>(null);
  // Les titres sont relus après chaque rendu : filtres, tri et pages changent les lignes.
  useLayoutEffect(() => {
    const table = ref.current;
    const heads = table?.tHead?.rows[0];
    if (!table || !heads) return;
    const labels = [...heads.cells].map((c) => c.textContent?.trim() ?? "");
    const primary = labels.findIndex(Boolean);
    for (const body of table.tBodies)
      for (const row of body.rows) {
        if (row.cells.length !== labels.length) continue;
        [...row.cells].forEach((cell, i) => {
          cell.dataset.label = labels[i];
          cell.dataset.role = i === primary ? "titre" : i < primary ? "choix" : labels[i] ? "valeur" : "action";
        });
      }
    table.dataset.fiches = "";
  });
  return (
    <div className="table-wrap">
      <table ref={ref} className={cn("w-full text-sm", className)}>
        {children}
      </table>
    </div>
  );
}
