"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fmtEur, groupe, initiales } from "@/lib/format";
import { formatSiren, libelleChampInsee } from "@/lib/clients";
import { getClient, rafraichirClient } from "@/lib/api";
import { useUi } from "@/context/UiContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Note from "@/components/ui/Note";
import { Spinner } from "@/components/ui/Misc";
import Tabs, { TabPanel } from "@/components/ui/Tabs";
import { PanneauHistorique, PanneauIdentite } from "@/components/clients/FichePanels";
import { ModaleEdition } from "@/components/clients/ClientModals";
import Icon from "@/components/ui/Icon";

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/* Message du rafraîchissement INSEE. Les valeurs viennent de l'API : rendu en JSX (échappé),
   jamais en chaîne HTML, puisque le toast interprète les chaînes comme du HTML. */
function messageRafraichissement(modifications) {
  if (modifications.length === 0) return "Fiche déjà à jour avec l'INSEE.";
  return (
    <>
      {pluriel(modifications.length, "champ")} mis à jour depuis l&apos;INSEE :
      {modifications.map(m => (
        <span key={m.champ} style={{ display: "block" }}>
          {libelleChampInsee(m.champ)} : {m.avant ?? "—"} → <b>{m.apres ?? "—"}</b>
        </span>
      ))}
    </>
  );
}

/* clientId : id du client sélectionné ; onMaj(fiche) : la liste suit les changements de la fiche */
export default function ClientFiche({ clientId, onMaj }) {
  const [client, setClient] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [onglet, setOnglet] = useState("identite");
  const [syncEnCours, setSyncEnCours] = useState(false);
  const { toast, openModal, closeModal } = useUi();
  const enCours = useRef(null);

  const charger = useCallback(async () => {
    enCours.current?.abort();
    const ctrl = new AbortController();
    enCours.current = ctrl;
    setErreur(null);
    try {
      setClient(await getClient(clientId, { signal: ctrl.signal }));
    } catch (err) {
      if (err.name !== "AbortError") setErreur(err.message);
    }
  }, [clientId]);

  useEffect(() => {
    charger();
    return () => enCours.current?.abort();
  }, [charger]);

  const appliquer = useCallback(fiche => {
    setClient(fiche);
    onMaj(fiche);
  }, [onMaj]);

  const rafraichir = async () => {
    setSyncEnCours(true);
    try {
      const { client: fiche, modifications } = await rafraichirClient(clientId);
      appliquer(fiche);
      toast(messageRafraichissement(modifications), modifications.length ? "ok" : "");
    } catch (err) {
      toast(<>Rafraîchissement impossible : {err.message}</>, "bad");
    } finally {
      setSyncEnCours(false);
    }
  };

  const modifier = () => openModal(
    <ModaleEdition
      client={client}
      onClose={closeModal}
      onEnregistre={fiche => {
        closeModal();
        appliquer(fiche);
        toast("Coordonnées du dirigeant mises à jour.", "ok");
      }}
    />
  );

  if (erreur) {
    return (
      <Card className="fiche">
        <Note tone="gold" ico="!">
          Fiche indisponible : {erreur}{" "}
          <button className="btn btn-ghost btn-s" type="button" onClick={charger}>Réessayer</button>
        </Note>
      </Card>
    );
  }

  if (!client) {
    return (
      <Card className="fiche">
        <p className="muted" style={{ margin: 0 }}><Spinner /> Chargement de la fiche…</p>
      </Card>
    );
  }

  const dernier = client.audits[0] ?? null;
  const nbAudits = client.audits.length;

  return (
    <Card className="fiche">
      <div className="fiche-head">
        <span className="fiche-mark">{initiales(client.company_name)}</span>
        <div className="grow">
          <h2>{client.company_name}</h2>
          <p className="small muted" style={{ margin: "2px 0 8px" }}>
            SIREN <span className="mono">{formatSiren(client.siren_number)}</span> · NAF {client.naf_code}
            {dernier && (
              <>
                {" · "}{dernier.head_count !== null ? `${groupe(dernier.head_count)} salariés` : "effectif non publié"}
                {" · "}CA {fmtEur(dernier.revenue)} ({dernier.publication_year})
              </>
            )}
          </p>
          <div className="row gap-s wrap">
            <Badge tone="sky">Secteur Alumny : {client.secteur.name}</Badge>
            <Badge tone="ink">{pluriel(nbAudits, "audit")}</Badge>
          </div>
        </div>
        <div className="crud-row">
          <button
            className="btn btn-ghost btn-s" type="button" onClick={rafraichir} disabled={syncEnCours}
            title="Raison sociale, code NAF, commune et forme juridique, d'après l'INSEE"
          >
            {syncEnCours ? <><Spinner /> Interrogation de l&apos;INSEE…</> : <><Icon name="rafraichir" /> Rafraîchir depuis l&apos;API</>}
          </button>
          <button
            className="btn btn-s" type="button" onClick={modifier} disabled={!client.dirigeant}
            title={client.dirigeant ? "Modifier l'e-mail et le téléphone du dirigeant" : "Aucun dirigeant enregistré"}
          >
            Modifier
          </button>
        </div>
      </div>

      <Tabs
        value={onglet}
        onChange={setOnglet}
        items={[
          { id: "identite", label: "Identité" },
          { id: "historique", label: `Historique des dossiers (${nbAudits})` }
        ]}
      />

      <TabPanel active={onglet === "identite"}>
        <PanneauIdentite client={client} />
      </TabPanel>
      <TabPanel active={onglet === "historique"}>
        <PanneauHistorique client={client} />
      </TabPanel>
    </Card>
  );
}
