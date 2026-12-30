/**
 * Horloge de référence des DONNÉES FICTIVES (historique, statistiques du back-office) :
 * elles sont générées relativement à cette date, pour rester cohérentes et déterministes.
 * Ne jamais l'utiliser pour un parcours client : validité d'une promotion, délai de
 * livraison, numéro de commande… passent par la date réelle (`new Date()`, `todayIso()`).
 */
export const DEMO_NOW = new Date("2026-10-26T14:30:00Z");

export const DAY_MS = 86_400_000;

export function daysAgo(n: number, hour = 10, minute = 0): Date {
  const d = new Date(DEMO_NOW.getTime() - n * DAY_MS);
  d.setUTCHours(hour, minute, 0, 0);
  return d;
}

/** Date réelle dans n jours (la Côte d'Ivoire est à l'heure UTC toute l'année) */
export function daysFromNow(n: number): Date {
  return new Date(Date.now() + n * DAY_MS);
}

/** Jour réel au format AAAA-MM-JJ */
export function todayIso(): string {
  return isoDay(new Date());
}

export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}
