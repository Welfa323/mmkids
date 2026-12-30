import { PackageSearch } from "lucide-react";
import { Suspense } from "react";
import type { Product } from "../types";
import { filterProducts, getFacets, sortProducts } from "../services/catalog.service";
import { toCards } from "../services/card-data";
import { activeFilterCount, PAGE_SIZE, parseFilters, type SearchParamsRecord } from "../services/url-filters";
import { FilterSidebar, ListingToolbar } from "./filter-panel";
import { ProductGrid } from "./product-rail";
import { EmptyState } from "@/shared/ui/misc";
import { Pagination } from "@/shared/ui/pagination";
import { ButtonLink } from "@/shared/ui/button";

/**
 * Liste de produits filtrable (serveur) : catégories, marques, collections, recherche.
 * Les filtres vivent dans l'URL → pages partageables et indexables.
 */
export function ProductListing({
  products,
  searchParams,
  basePath,
  hideBrands,
  keepOrder,
}: {
  products: Product[];
  searchParams: SearchParamsRecord;
  basePath: string;
  hideBrands?: boolean;
  /** conserve l'ordre fourni (ex. pertinence de la recherche) quand aucun tri n'est choisi */
  keepOrder?: boolean;
}) {
  const f = parseFilters(searchParams);
  const base = f.subcategory ? products.filter((p) => p.subcategory === f.subcategory) : products;
  const facets = getFacets(base);
  const filtered = filterProducts(base, f);
  const sorted = keepOrder && !f.sort ? filtered : sortProducts(filtered, f.sort);
  const page = Math.min(f.page, Math.max(1, Math.ceil(sorted.length / PAGE_SIZE)));
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const activeCount = activeFilterCount(f);

  const hrefFor = (n: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => typeof v === "string" && k !== "page" && params.set(k, v));
    if (n > 1) params.set("page", String(n));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <Suspense>
        <FilterSidebar facets={facets} hideBrands={hideBrands} />
      </Suspense>
      <div className="min-w-0">
        <Suspense>
          <ListingToolbar facets={facets} total={sorted.length} activeCount={activeCount} hideBrands={hideBrands} />
        </Suspense>
        {sorted.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="size-7" />}
            title="Aucun produit ne correspond"
            description="Essayez d'élargir votre fourchette de prix ou de retirer un filtre."
            action={
              <ButtonLink href={basePath} variant="outline">
                Réinitialiser les filtres
              </ButtonLink>
            }
          />
        ) : (
          <>
            <ProductGrid products={toCards(visible)} className="lg:grid-cols-3 xl:grid-cols-4" />
            <Pagination page={page} size={PAGE_SIZE} total={sorted.length} hrefFor={hrefFor} label="produits" className="card mt-8" />
          </>
        )}
      </div>
    </div>
  );
}
