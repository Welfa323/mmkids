// API publique du module Catalogue
export * from "./types";
export * from "./services/catalog.service";
export { toCardData, toCards } from "./services/card-data";
export { CATEGORIES, CATEGORY_BY_SLUG, subcategoryName } from "./data/categories";
export { COLOR_HEX } from "./data/products";
