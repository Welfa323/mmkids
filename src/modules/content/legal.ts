import { SITE } from "@/shared/lib/site";
import { formatPrice } from "@/shared/lib/format";

export interface LegalPage {
  title: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
}

const { company, rccm, ncc, capital } = SITE.legal;

/**
 * Textes modèles. Les mentions « [à compléter] » et les identifiants fictifs de SITE.legal
 * sont à remplacer, et l'ensemble à faire valider par un juriste, avant toute mise en ligne.
 */
export const LEGAL_PAGES: Record<string, LegalPage> = {
  cgv: {
    title: "Conditions générales de vente",
    intro: `Elles s'appliquent à toute commande passée sur ${SITE.domain} auprès de ${company}.`,
    sections: [
      { heading: "1. Vendeur", paragraphs: [`${company}, au capital de ${capital}, RCCM ${rccm}, NCC ${ncc}, ${SITE.address}. Contact : ${SITE.phone}, ${SITE.email}.`] },
      { heading: "2. Produits", paragraphs: ["Les articles sont proposés dans la limite des stocks disponibles. Les photos illustrent les produits ; de légères différences de couleur peuvent apparaître selon les écrans.", "Les tailles sont données à titre indicatif : le guide des tailles aide à choisir selon la stature de l'enfant."] },
      { heading: "3. Prix", paragraphs: ["Les prix sont indiqués en francs CFA (FCFA), toutes taxes comprises, hors frais de livraison. Les frais de livraison sont affichés avant la validation de la commande.", "Le prix appliqué est celui affiché au moment de la commande."] },
      { heading: "4. Promotions, bons d'achat et points", paragraphs: ["Les promotions sans code s'appliquent automatiquement et ne se cumulent pas entre elles : la plus avantageuse est retenue. Un seul code promo est accepté par commande ; il se calcule après les promotions automatiques.", "Un bon d'achat s'utilise en une seule fois. Le montant qui dépasse celui de la commande n'est pas remboursé.", "Les points de fidélité peuvent régler jusqu'à 30 % du montant des articles."] },
      { heading: "5. Commande", paragraphs: ["La commande est ferme après validation du récapitulatif et acceptation des présentes conditions. Une confirmation est envoyée au client.", "Une commande peut être annulée depuis l'espace client tant qu'elle n'est pas expédiée."] },
      { heading: "6. Paiement", paragraphs: ["Le règlement s'effectue par Mobile Money, carte bancaire, en trois fois ou avec acompte, par virement ou à la livraison, selon les moyens proposés pour la commande.", "Une commande payée par virement est réservée 48 heures dans l'attente du règlement."] },
      { heading: "7. Livraison", paragraphs: [`Les délais et les tarifs par zone figurent sur la page « Livraison & tarifs ». La livraison standard est offerte dès ${formatPrice(SITE.freeShippingThreshold)} d'achat à Abidjan et dès 50 000 FCFA à l'intérieur du pays.`, "Le client vérifie l'état du colis à la réception et signale toute anomalie au service client dans les meilleurs délais."] },
      { heading: "8. Échanges, retours et remboursements", paragraphs: ["L'échange de taille est gratuit pendant 15 jours après la livraison. Une demande de remboursement peut être faite dans les 7 jours après la livraison. L'article doit être rendu non porté, non lavé et avec ses étiquettes.", "Le remboursement est effectué sous 48 heures après contrôle de l'article, en Mobile Money ou en bon d'achat. [À compléter : articles non repris pour raison d'hygiène, et délai légal de rétractation applicable.]"] },
      { heading: "9. Garanties et responsabilité", paragraphs: ["Le client bénéficie des garanties prévues par la loi en cas de défaut de conformité ou de vice caché.", "Le vendeur n'est pas responsable d'un retard dû à un cas de force majeure ou à des informations de livraison inexactes."] },
      { heading: "10. Droit applicable et litiges", paragraphs: [`Les présentes conditions sont soumises au droit ivoirien. En cas de différend, le client contacte d'abord le service client (${SITE.email}) pour rechercher une solution amiable. À défaut, les tribunaux ivoiriens compétents sont saisis.`] },
    ],
  },
  "mentions-legales": {
    title: "Mentions légales",
    intro: `Informations sur l'éditeur et l'hébergeur du site ${SITE.domain}.`,
    sections: [
      { heading: "Éditeur", paragraphs: [`${company}, au capital de ${capital}.`, `Siège : ${SITE.address}.`, `RCCM : ${rccm} — NCC : ${ncc}.`, `Téléphone : ${SITE.phone} — Email : ${SITE.email}.`] },
      { heading: "Directeur de la publication", paragraphs: ["[À compléter : nom et prénom du représentant légal.]"] },
      { heading: "Hébergeur", paragraphs: ["[À compléter : nom, adresse et téléphone de l'hébergeur.]"] },
      { heading: "Propriété intellectuelle", paragraphs: ["Les textes, le logo et la charte graphique du site ne peuvent être reproduits sans autorisation écrite de l'éditeur.", "Dans cette version de démonstration, les photos de produits proviennent de la banque d'images libre de droits Pixabay et ne représentent pas les articles réels."] },
    ],
  },
  confidentialite: {
    title: "Politique de confidentialité",
    intro: "Quelles données nous utilisons, pourquoi, et comment exercer vos droits.",
    sections: [
      { heading: "Version de démonstration", paragraphs: ["Ce site est un prototype : le panier, le compte, les favoris et les commandes sont conservés uniquement dans votre navigateur et ne sont transmis à aucun serveur. Vous pouvez les supprimer en effaçant les données du site dans votre navigateur.", "Les sections suivantes décrivent le fonctionnement prévu à l'ouverture de la boutique."] },
      { heading: "Responsable du traitement", paragraphs: [`${company}, ${SITE.address}, ${SITE.email}.`] },
      { heading: "Données collectées", paragraphs: ["Identité et coordonnées (nom, téléphone, email, adresse de livraison), historique des commandes et des paiements, échanges avec le service client.", "Les données de carte bancaire et les codes Mobile Money sont traités par nos prestataires de paiement ; nous ne les conservons pas."] },
      { heading: "Utilisation", paragraphs: ["Traiter, livrer et facturer les commandes ; gérer les échanges et les retours ; gérer le compte et le programme de fidélité ; prévenir la fraude.", "Les messages promotionnels par email, SMS ou WhatsApp ne sont envoyés qu'avec votre accord, que vous pouvez retirer à tout moment."] },
      { heading: "Destinataires", paragraphs: ["Les données sont accessibles à nos équipes habilitées, à nos transporteurs, à nos prestataires de paiement et à notre hébergeur, dans la limite de leurs missions. Elles ne sont pas vendues."] },
      { heading: "Durée de conservation", paragraphs: ["[À compléter : durées retenues pour les comptes inactifs, les commandes et les pièces comptables.]"] },
      { heading: "Vos droits", paragraphs: [`Conformément à la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel, vous pouvez demander l'accès à vos données, leur rectification ou leur suppression, et vous opposer à leur utilisation, en écrivant à ${SITE.email}.`, "Vous pouvez aussi saisir l'autorité de protection des données, l'ARTCI."] },
      { heading: "Données des enfants", paragraphs: ["Le site s'adresse aux adultes. Les informations sur un enfant (âge, taille) servent seulement à conseiller une taille et sont facultatives."] },
      { heading: "Cookies et stockage local", paragraphs: ["Le site utilise le stockage local du navigateur pour les fonctions indispensables (panier, connexion, favoris). Il n'utilise pas de traceur publicitaire."] },
    ],
  },
};
