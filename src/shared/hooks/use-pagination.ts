"use client";

import { useState } from "react";

/**
 * Découpe une liste en pages. `resetKey` regroupe les filtres : quand il change, on revient en page 1.
 * La page est toujours ramenée dans les bornes, même si la liste raccourcit.
 */
export function usePagination<T>(items: T[], { size: initialSize = 20, resetKey = "" }: { size?: number; resetKey?: string } = {}) {
  const [size, setSize] = useState(initialSize);
  const [wanted, setPage] = useState(1);
  const [key, setKey] = useState(resetKey);
  if (key !== resetKey) {
    setKey(resetKey);
    setPage(1);
  }
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = key !== resetKey ? 1 : Math.min(wanted, pages);
  return {
    pageItems: items.slice((page - 1) * size, page * size),
    /** à étaler sur <Pagination /> */
    pager: {
      page,
      size,
      total: items.length,
      onPage: setPage,
      onSize: (n: number) => {
        // garde à l'écran le premier élément affiché
        setPage(Math.floor(((page - 1) * size) / n) + 1);
        setSize(n);
      },
    },
  };
}
