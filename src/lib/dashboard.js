/* ------------------------------------------------------------
   Tableau de bord : libellés de la réponse de GET /api/companies/dashboard/
   ------------------------------------------------------------ */

/* Statut d'un dossier (API) → libellé affiché, qui porte aussi la teinte du badge (STATUT_TON) */
export const STATUTS_DASHBOARD = {
  documents_en_attente: "documents en attente",
  en_cours_analyse: "en cours d'analyse",
  analyse: "analysé",
  rapport_genere: "rapport généré"
};

export const libelleStatut = statut => STATUTS_DASHBOARD[statut] ?? statut;

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/* Motif d'un audit « à traiter » : icône, texte, action et étape du dossier à ouvrir */
const MOTIFS = {
  documents_manquants: {
    ico: "deposer", cta: "Déposer", etape: 2,
    texte: () => "Aucun document déposé"
  },
  extraction_a_verifier: {
    ico: "alerte", cta: "Vérifier", etape: 2,
    texte: nb => nb ? `${pluriel(nb, "document")} à vérifier après extraction` : "Extraction à vérifier"
  },
  questions_en_attente: {
    ico: "question", cta: "Répondre", etape: 3,
    texte: nb => nb ? `${pluriel(nb, "question")} en attente de réponse` : "Questions en attente de réponse"
  },
  rapport_a_generer: {
    ico: "rapport", cta: "Générer", etape: 5,
    texte: () => "Résultats prêts — rapport non généré"
  },
  rapport_en_erreur: {
    ico: "relance", cta: "Relancer", etape: 5,
    texte: () => "La dernière génération du rapport a échoué"
  }
};

export function motifATraiter(motif, nb) {
  const m = MOTIFS[motif];
  if (!m) return { ico: "info", cta: "Ouvrir", etape: undefined, texte: motif };
  return { ...m, texte: m.texte(nb) };
}

/* « 2026-11-26 » → « 26/11/2026 » */
export const dateCourte = iso => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : null);

/* Date du jour en toutes lettres : « jeudi 27 novembre 2026 ». À n'appeler qu'après le montage. */
export function dateDuJourLongue() {
  const texte = new Date().toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}
