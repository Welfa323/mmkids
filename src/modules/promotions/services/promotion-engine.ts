/**
 * Moteur promotionnel : évalue un code promo sur un panier.
 * Chaque type de promotion est une règle indépendante — on peut en ajouter sans toucher au panier.
 */
import { todayIso } from "@/shared/lib/clock";
import { formatPrice } from "@/shared/lib/format";
import { PROMOTIONS, VOUCHERS, type Promotion } from "../data/promotions";

export interface PricedLine {
  productId: string;
  category: string;
  subcategory: string;
  brand: string;
  unitPrice: number;
  qty: number;
  /** remise automatique déjà appliquée à la ligne (le code promo se calcule après) */
  autoDiscount?: number;
}

/** Ce que l'on sait du client au moment d'évaluer un code */
export interface PromoContext {
  isFirstOrder?: boolean;
  totalSpent?: number;
  /** codes déjà utilisés par ce client */
  usedCodes?: string[];
}

const net = (l: PricedLine) => l.unitPrice * l.qty - (l.autoDiscount ?? 0);
const sumNet = (lines: PricedLine[]) => lines.reduce((s, l) => s + net(l), 0);

export interface PromoEvaluation {
  ok: boolean;
  code: string;
  message: string;
  discount: number;
  freeShipping?: boolean;
  promotion?: Promotion;
}

export function findPromotionByCode(code: string): Promotion | undefined {
  return PROMOTIONS.find((p) => p.code?.toUpperCase() === code.trim().toUpperCase());
}

export function isActive(p: Promotion): { ok: boolean; reason?: string } {
  const now = todayIso();
  if (p.status === "brouillon") return { ok: false, reason: "Ce code n'est pas encore publié." };
  if (now < p.startsAt) return { ok: false, reason: `Ce code sera valable à partir du ${p.startsAt.split("-").reverse().join("/")}.` };
  if (now > p.endsAt) return { ok: false, reason: "Ce code a expiré." };
  return { ok: true };
}

export interface AutoPromotion {
  id: string;
  name: string;
  discount: number;
}

/**
 * Promotions sans code, appliquées d'office. Elles ne se cumulent pas entre elles :
 * chaque article reçoit la plus avantageuse. Renvoie la remise de chaque ligne.
 */
export function evaluateAutoPromotions(lines: PricedLine[]): { perLine: number[]; applied: AutoPromotion[] } {
  const promos = PROMOTIONS.filter((p) => !p.code && isActive(p).ok);
  const best = lines.map(() => ({ discount: 0, promo: undefined as Promotion | undefined }));

  // 1. Remises en pourcentage : par marque, ou à partir de 3 exemplaires du même article (toutes tailles confondues)
  for (const p of promos) {
    if (p.type !== "marque" && p.type !== "quantite") continue;
    lines.forEach((l, i) => {
      const units = lines.reduce((n, x) => (x.productId === l.productId ? n + x.qty : n), 0);
      const eligible = p.type === "marque" ? l.brand === p.brand : units >= 3;
      const discount = eligible ? Math.round((l.unitPrice * l.qty * p.value) / 100) : 0;
      if (discount > best[i].discount) best[i] = { discount, promo: p };
    });
  }

  // 2. « 2 achetés = 1 offert » : par lot de 3 articles, les moins chers sont offerts
  for (const p of promos) {
    if (p.type !== "x_achetes_y_offert") continue;
    const units = lines.flatMap((l, i) => (!p.category || l.category === p.category ? Array.from({ length: l.qty }, () => ({ i, price: l.unitPrice })) : []));
    const free = units.sort((a, b) => a.price - b.price).slice(0, Math.floor(units.length / 3) * p.value);
    const group = [...new Set(units.map((u) => u.i))];
    const offered = free.reduce((s, u) => s + u.price, 0);
    if (offered <= group.reduce((s, i) => s + best[i].discount, 0)) continue;
    group.forEach((i) => (best[i] = { discount: free.reduce((s, u) => (u.i === i ? s + u.price : s), 0), promo: p }));
  }

  const applied = promos
    .map((p) => ({ id: p.id, name: p.name, discount: best.reduce((s, b) => (b.promo === p ? s + b.discount : s), 0) }))
    .filter((p) => p.discount > 0);
  return { perLine: best.map((b) => b.discount), applied };
}

export function evaluatePromoCode(code: string, lines: PricedLine[], ctx: PromoContext = {}): PromoEvaluation {
  const promo = findPromotionByCode(code);
  const subtotal = sumNet(lines);
  const fail = (message: string): PromoEvaluation => ({ ok: false, code, message, discount: 0 });
  if (!promo) return fail("Code promo inconnu. Vérifiez l'orthographe.");
  const active = isActive(promo);
  if (!active.ok) return fail(active.reason!);
  if (promo.minOrder && subtotal < promo.minOrder) return fail(`Ce code nécessite un minimum d'achat de ${formatPrice(promo.minOrder)}.`);
  if (promo.type === "premiere_commande" && ctx.isFirstOrder === false) return fail("Ce code est réservé à la première commande.");
  if (promo.type === "anniversaire" && ctx.usedCodes?.includes(promo.code!)) return fail("Vous avez déjà utilisé ce code.");
  if (promo.minSpent && (ctx.totalSpent ?? 0) <= promo.minSpent) return fail("Ce code est réservé à nos clients VIP connectés.");

  const cap = (v: number) => Math.round(promo.maxDiscount ? Math.min(v, promo.maxDiscount) : v);
  const pct = (base: number) => cap((base * promo.value) / 100);

  switch (promo.type) {
    case "livraison_gratuite":
      return { ok: true, code, message: "Livraison offerte appliquée 🎉", discount: 0, freeShipping: true, promotion: promo };
    case "code_montant":
      return { ok: true, code, message: `−${formatPrice(promo.value)} appliqués`, discount: Math.min(promo.value, subtotal), promotion: promo };
    case "categorie": {
      const eligible = lines.filter((l) => l.subcategory.includes(promo.category!) || l.category === promo.category);
      const base = sumNet(eligible);
      if (!base) return fail("Aucun article de votre panier n'est concerné par ce code.");
      return { ok: true, code, message: `−${promo.value} % sur ${eligible.length} article(s) éligible(s)`, discount: pct(base), promotion: promo };
    }
    case "marque": {
      const base = sumNet(lines.filter((l) => l.brand === promo.brand));
      if (!base) return fail("Aucun article de cette marque dans votre panier.");
      return { ok: true, code, message: `−${promo.value} % sur la marque`, discount: pct(base), promotion: promo };
    }
    default: {
      const base = promo.category ? sumNet(lines.filter((l) => l.category === promo.category)) : subtotal;
      if (!base) return fail("Aucun article de votre panier n'est concerné par ce code.");
      return { ok: true, code, message: `−${promo.value} % appliqués`, discount: pct(base), promotion: promo };
    }
  }
}

export function evaluateVoucher(code: string, usedVouchers: string[] = []): { ok: boolean; amount: number; message: string } {
  const key = code.trim().toUpperCase();
  const amount = VOUCHERS[key];
  if (!amount) return { ok: false, amount: 0, message: "Bon d'achat invalide." };
  if (usedVouchers.includes(key)) return { ok: false, amount: 0, message: "Ce bon d'achat a déjà été utilisé." };
  return { ok: true, amount, message: `Bon d'achat de ${formatPrice(amount)} appliqué` };
}

/** Résumé lisible d'une promotion (ex. « −20 % sur les chaussures du 1er au 15 novembre ») */
export function describePromotion(p: Pick<Promotion, "type" | "value" | "category" | "brand" | "startsAt" | "endsAt" | "minOrder">, labels: { category?: string; brand?: string } = {}): string {
  const fmt = (d: string) => {
    const [, m, day] = d.split("-").map(Number);
    const months = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
    return `${day === 1 ? "1er" : day} ${months[m - 1]}`;
  };
  const period = p.startsAt && p.endsAt ? ` du ${fmt(p.startsAt)} au ${fmt(p.endsAt)}` : "";
  const target = labels.category ? ` sur ${labels.category.toLowerCase()}` : labels.brand ? ` sur la marque ${labels.brand}` : "";
  const min = p.minOrder ? ` dès ${formatPrice(p.minOrder)} d'achat` : "";
  switch (p.type) {
    case "code_montant":
      return `−${formatPrice(p.value)}${target}${min}${period}`;
    case "livraison_gratuite":
      return `Livraison gratuite${min}${period}`;
    case "x_achetes_y_offert":
      return `2 achetés = 1 offert${target}${period}`;
    case "produit_offert":
      return `Un produit offert${min}${period}`;
    default:
      return `−${p.value} %${target}${min}${period}`;
  }
}
