/* ============================================================
   Alumny — Jeu de données de démonstration partagé
   (équivalent de l'objet AL de js/common.js dans la maquette)
   ============================================================ */

export const UTILISATEUR_DEFAUT = { nom: "Ny Aina R.", initiales: "NR", role: "Admin" };

export const SECTEURS = ["BTP", "Services", "Industrie"];

/* Navigation de la barre latérale : les `href` sont désormais des routes Next. */
export const NAV = [
  { g: "Audit" },
  { id: "nouveau", href: "/nouveau-dossier", ico: "nouvel-audit", label: "Nouvel audit" },
  { id: "audits", href: "/audits", ico: "audits", label: "Audits" },
  { g: "Pilotage" },
  { id: "dashboard", href: "/dashboard", ico: "dashboard", label: "Tableau de bord" },
  { id: "clients", href: "/clients", ico: "clients", label: "Clients" },
  // { g: "Configuration" },
  // { id: "intel", href: "/intelligence", ico: "veille", label: "Benchmark & veille" },
  { g: "Configuration" },
  { id: "parametres", href: "/parametres", ico: "parametres", label: "Paramètres & admin" }
];

/* Où l'IA agit dans l'outil — le niveau (P0/P1/P2) est la faisabilité, pas une étape produit */
export const IA_MAP = [
  {
    g: "Module 1 — Onboarding", href: "/nouveau-dossier", items: [
      ["Classification automatique du secteur réel", "ML · zero-shot LLM puis fine-tuning", 1],
      ["Questionnaire adaptatif", "Agent · questions selon les données déjà extraites", 0],
      ["Qualification & scoring du lead", "Agent · heuristique puis historique de conversion", 2]
    ]
  },
  {
    g: "Module 2 — Analyse documentaire", href: "/audits", items: [
      ["Extraction documentaire", "Agent · RAG sur devis déjà traités", 0],
      ["Anonymisation RGPD", "Agent · regex + NER local (Presidio/spaCy)", 0],
      ["Auto-évaluation de la qualité d'extraction", "Agent · bornes min/max par secteur", 0],
      ["Orchestrateur multi-secteurs", "Agent · secteur déclaré vs contenu réel", 0],
      ["Comparaison multi-devis", "Agent · cohérence interne du dossier", 0],
      ["Détection d'anomalies et d'incohérences", "ML · Isolation Forest / autoencodeur", 1]
    ]
  },
  {
    g: "Modules 3 & 4 — Cockpit", href: "/audits", items: [
      ["Recommandation d'actions à 30 jours", "Agent · RAG sur playbooks consultants", 0],
      ["Score de risque de défaillance", "ML · Altman Z-score sur données publiques", 0],
      ["Score de santé organisationnelle appris", "ML · remplace la pondération manuelle", 2],
      ["Coefficient d'improductivité réel", "ML · remplace le 20 % par défaut", 2],
      ["Marge brute par type de prestation", "ML · régression sur historique", 2]
    ]
  },
  {
    g: "Rapport", href: "/audits", items: [
      ["Copilote de rédaction du rapport", "Agent · RAG sur la base métier Alumny", 0],
      ["Mise en page dynamique", "Agent · règles puis retour consultants", 2],
      ["Suivi post-audit & relance", "Agent · intégration CRM / Calendly", 2]
    ]
  },
  {
    g: "Benchmark & veille", href: "/intelligence", items: [
      ["Clustering d'entreprises comparables", "ML · K-means / DBSCAN sur SIRENE-Pappers", 0],
      ["Benchmarking sectoriel", "Agent · RAG CAPEB/FFB/INSEE puis devis anonymisés", 1],
      ["Veille réglementaire & fiscale BTP", "Agent · RAG textes légaux, Loi LME", 0],
      ["Prix des matières premières", "ML · série temporelle indices INSEE/BTP", 0],
      ["BFR de référence sectoriel", "ML · série temporelle macro-sectorielle", 0],
      ["Synthèse comparative sectorielle", "Agent · RAG documentation interne", 1]
    ]
  },
  {
    g: "Clients", href: "/clients", items: [
      ["Prédiction de churn / conversion", "ML · historique commercial Alumny", 2],
      ["Scoring de probabilité d'impayé", "ML · clientèle Alumny", 2],
      ["Copilote post-audit", "Agent · RAG sur le rapport et les documents du client", 2]
    ]
  }
];

export const STATUT_TON = {
  "brouillon": "ink",
  "documents en attente": "warn",
  "en cours d'analyse": "sky",
  "analysé": "gold",
  "rapport généré": "ok",
  "archivé": "ink"
};
