import type { Product, ProductCardData } from "../types";

/** À appeler côté serveur, avant de passer des produits à ProductCard / ProductRail / ProductGrid */
export function toCardData(p: Product): ProductCardData {
  const sized = p.options.some((o) => o.name === "Taille" || o.name === "Pointure");
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brandName: p.brandName,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    discountPct: p.discountPct,
    images: p.images.slice(0, 2),
    rating: p.rating,
    reviewCount: p.reviewCount,
    stock: p.stock,
    availability: p.availability,
    availableAt: p.availableAt,
    isNew: p.isNew,
    isFlashSale: p.isFlashSale,
    flashSoldPct: p.flashSoldPct,
    // Avec une taille à choisir, la carte renvoie vers la fiche : le détail des options est inutile
    options: sized ? p.options.map((o) => ({ name: o.name, values: [] })) : p.options,
  };
}

export const toCards = (products: Product[]) => products.map(toCardData);
