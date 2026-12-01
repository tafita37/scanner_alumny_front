"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import PageShell from "@/components/shell/PageShell";
import KpiCard from "@/components/ui/KpiCard";
import { Spinner } from "@/components/ui/Misc";
import Note from "@/components/ui/Note";
import DossiersTable from "@/components/dashboard/DossiersTable";
import DashboardAside from "@/components/dashboard/DashboardAside";
import { useUser } from "@/context/UserContext";
import { getDashboard } from "@/lib/api";
import { dateDuJourLongue } from "@/lib/dashboard";
import Icon from "@/components/ui/Icon";

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/* Pied d'un KPI calculé sur les seuls audits dont le rapport est généré */
const surRapports = n => n > 0 ? `sur ${pluriel(n, "rapport")} remis` : "aucun rapport remis pour l'instant";

function kpis({ compteurs, kpis: k }) {
  const perte = k.perte_cumulee;
  const delai = k.delai_moyen_jours;
  return [
    {
      label: "Dossiers actifs", valeur: compteurs.actifs,
      pied: `sur ${pluriel(compteurs.total, "dossier")} au total`
    },
    {
      label: "Fuite détectée (cumul)", valeur: perte.valeur, suffixe: " €",
      pied: surRapports(perte.nb_audits) + (perte.partielle ? " · estimation partielle" : "")
    },
    {
      label: "Score moyen /100", valeur: k.score_moyen,
      pied: k.score_moyen === null ? "méthode de calcul à définir" : "sur les audits notés"
    },
    {
      label: "Délai moyen d'audit", valeur: delai.valeur, suffixe: " j",
      pied: delai.nb_audits > 0 ? `création → rapport, ${surRapports(delai.nb_audits)}` : surRapports(0)
    }
  ];
}

/* Sous-titre de l'accueil : ce qui est en cours dans le portefeuille */
function resumeActivite({ en_analyse, rapports_a_generer }) {
  const parties = [];
  if (en_analyse > 0) parties.push(`${pluriel(en_analyse, "audit")} en cours d'analyse`);
  if (rapports_a_generer > 0) parties.push(`${pluriel(rapports_a_generer, "rapport")} à générer`);
  return parties.join(", ");
}

export default function DashboardView() {
  const { user } = useUser();
  const prenom = user.nom.split(" ")[0];

  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState(null);
  /* Date du jour calculée après le montage : le rendu serveur et le navigateur restent identiques. */
  const [aujourdhui, setAujourdhui] = useState("");
  const enCours = useRef(null);

  const charger = useCallback(async () => {
    enCours.current?.abort();
    const ctrl = new AbortController();
    enCours.current = ctrl;
    setErreur(null);
    try {
      const reponse = await getDashboard({ signal: ctrl.signal });
      setDonnees(reponse);
    } catch (err) {
      if (err.name !== "AbortError") setErreur(err.message);
    }
  }, []);

  useEffect(() => {
    setAujourdhui(dateDuJourLongue());
    charger();
    return () => enCours.current?.abort();
  }, [charger]);

  const compteurs = donnees?.compteurs;
  const resume = compteurs ? resumeActivite(compteurs) : "";

  return (
    <PageShell
      section="Pilotage"
      title="Tableau de bord"
      actions={
        <>
          <Link className="btn btn-ghost btn-s" href="/audits">Audits en cours</Link>
          <Link className="btn" href="/nouveau-dossier"><Icon name="ajouter" /> Nouvel audit</Link>
        </>
      }
    >
      <section className="hello">
        <div>
          {aujourdhui && <p className="hand">{aujourdhui}</p>}
          <h1>
            Bonjour {prenom}
            {compteurs && (compteurs.a_traiter > 0
              ? ` — ${pluriel(compteurs.a_traiter, "dossier")} ${compteurs.a_traiter > 1 ? "demandent" : "demande"} ton attention`
              : " — rien ne demande ton attention pour l'instant")}
          </h1>
          {resume && <p className="muted">{resume}.</p>}
        </div>
      </section>

      {erreur && (
        <Note tone="gold" ico="attention" className="mt">
          Tableau de bord indisponible : {erreur}{" "}
          <button className="btn btn-ghost btn-s" type="button" onClick={charger}>Réessayer</button>
        </Note>
      )}

      {!donnees ? (
        !erreur && <p className="muted mt"><Spinner /> Chargement du tableau de bord…</p>
      ) : (
        <>
          <div className="grid g-4 mt">
            {kpis(donnees).map(k => <KpiCard key={k.label} {...k} />)}
          </div>

          <div className="dash-cols mt">
            <DossiersTable dossiers={donnees.dossiers} />
            <DashboardAside
              aTraiter={donnees.a_traiter}
              repartition={donnees.repartition_secteurs}
              total={donnees.compteurs.total}
            />
          </div>
        </>
      )}
    </PageShell>
  );
}
