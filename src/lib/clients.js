/* ------------------------------------------------------------
   Clients : libellés et calculs d'affichage des réponses de
   GET /api/companies/clients/ et GET /api/companies/clients/<id>/
   ------------------------------------------------------------ */

const ESPACE = " "; // espace insécable, comme dans format.js

/* « 812456789 » → « 812 456 789 » */
export const formatSiren = siren =>
  siren ? String(siren).replace(/(\d{3})(?=\d)/g, `$1${ESPACE}`) : "—";

/* « 81245678900023 » → « 812 456 789 00023 » */
export const formatSiret = siret =>
  siret && siret.length === 14 ? `${formatSiren(siret.slice(0, 9))}${ESPACE}${siret.slice(9)}` : (siret || "—");

/* { first_name, name } → « Marc Duran », ou null */
export const nomDirigeantClient = dirigeant =>
  [dirigeant?.first_name, dirigeant?.name].filter(Boolean).join(" ") || null;

/* Texte sur lequel porte la recherche de la liste : nom, SIREN (avec ou sans espaces), dirigeant */
export const texteRecherche = client =>
  `${client.company_name} ${client.siren_number} ${nomDirigeantClient(client.dirigeant) ?? ""}`.toLowerCase();

/* Champ modifié par le rafraîchissement INSEE → libellé affiché */
const CHAMPS_INSEE = {
  company_name: "Raison sociale",
  naf_code: "Code NAF",
  city: "Commune",
  company_type: "Forme juridique"
};

export const libelleChampInsee = champ => CHAMPS_INSEE[champ] ?? champ;

/* Évolution relative de `avant` à `apres`, en % ; null si incalculable */
export function evolution(avant, apres) {
  if (avant === null || avant === undefined || apres === null || apres === undefined || avant === 0) return null;
  return ((apres - avant) / Math.abs(avant)) * 100;
}
