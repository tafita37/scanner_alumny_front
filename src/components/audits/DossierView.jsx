"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageShell from "@/components/shell/PageShell";
import Badge, { StatusBadge } from "@/components/ui/Badge";
import { Spinner, Steps } from "@/components/ui/Misc";
import RecapOnboarding from "@/components/audits/RecapOnboarding";
import EtapeDocuments from "@/components/documents/EtapeDocuments";
import EtapeQuestions from "@/components/questionnaire/EtapeQuestions";
import EtapeCockpit from "@/components/cockpit/EtapeCockpit";
import EtapeRapport from "@/components/rapports/EtapeRapport";
import { useDossiers } from "@/context/DossiersContext";
import { ETAPES_AUDIT, lienDossier } from "@/lib/dossiers";
import Icon from "@/components/ui/Icon";

/* Page d'un dossier d'audit : les 5 étapes s'enchaînent ici.
   On peut revenir sur toute étape déjà atteinte, jamais sauter au-delà. */
export default function DossierView({ refDossier, etapeDemandee }) {
  const router = useRouter();
  const { dossiers, charge, erreur, recharger, majDossier } = useDossiers();
  const dossier = dossiers.find(d => d.ref === refDossier);
  const [choisie, setChoisie] = useState(null);

  /* Un lien vers une autre étape de ce même dossier (?etape=…) l'emporte sur le choix local. */
  const [demandeSuivie, setDemandeSuivie] = useState(etapeDemandee);
  if (demandeSuivie !== etapeDemandee) {
    setDemandeSuivie(etapeDemandee);
    setChoisie(null);
  }

  if (!dossier) {
    return (
      <PageShell section="Audit" title={!charge ? "Chargement…" : erreur ? "Audits indisponibles" : "Dossier introuvable"}>
        {!charge ? <Spinner /> : erreur ? (
          <p className="muted">
            {erreur}{" "}
            <button className="btn btn-ghost btn-s" type="button" onClick={recharger}>Réessayer</button>
          </p>
        ) : (
          <p className="muted">
            Aucun dossier <b>{refDossier}</b>. <Link href="/audits">Retour aux audits</Link>
          </p>
        )}
      </PageShell>
    );
  }

  const atteinte = dossier.etape;
  const vue = Math.min(Math.max(choisie ?? etapeDemandee ?? atteinte, 1), atteinte);

  const aller = n => {
    setChoisie(n);
    router.replace(lienDossier(refDossier, n), { scroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* Termine l'étape courante et ouvre la suivante. */
  const avancer = (n, patch = {}) => {
    majDossier(refDossier, { ...patch, etape: Math.max(atteinte, n) });
    aller(n);
  };

  return (
    <PageShell
      section={`Audit · ${dossier.ref}`}
      title={dossier.client}
      actions={
        <>
          <Badge tone="sky">{dossier.secteur}</Badge>
          <StatusBadge statut={dossier.statut} />
          <Link className="btn btn-ghost btn-s" href="/audits"><Icon name="retour" /> Audits</Link>
        </>
      }
    >
      <Steps etapes={ETAPES_AUDIT} courante={vue} atteinte={atteinte} onAller={aller} className="mb" />

      {vue === 1 && <RecapOnboarding dossier={dossier} onSuivant={() => aller(2)} />}

      {vue === 2 && <EtapeDocuments auditId={dossier.id} onSuivant={() => avancer(3, { statut: "en cours d'analyse" })} />}

      {vue === 3 && <EtapeQuestions auditId={dossier.id} onSuivant={() => avancer(4, { statut: "analysé" })} />}

      {vue === 4 && <EtapeCockpit dossier={dossier} onSuivant={() => avancer(5)} onCompleter={() => aller(3)} onDocuments={() => aller(2)} />}

      {vue === 5 && (
        <EtapeRapport
          auditId={dossier.id}
          client={dossier.client}
          onGenere={() => {
            majDossier(refDossier, { statut: "rapport généré" });
            recharger(); // remaining_step passé à 0 par le back : l'audit sort des « en cours »
          }}
          onQuestions={() => aller(3)}
        />
      )}
    </PageShell>
  );
}
