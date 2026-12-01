"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import PageShell from "@/components/shell/PageShell";
import ClientList from "@/components/clients/ClientList";
import ClientFiche from "@/components/clients/ClientFiche";
import Card from "@/components/ui/Card";
import Note from "@/components/ui/Note";
import { Spinner } from "@/components/ui/Misc";
import { listerClients } from "@/lib/api";
import Icon from "@/components/ui/Icon";

export default function ClientsView() {
  const [clients, setClients] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [q, setQ] = useState("");
  const [courant, setCourant] = useState(null);
  const enCours = useRef(null);

  const charger = useCallback(async () => {
    enCours.current?.abort();
    const ctrl = new AbortController();
    enCours.current = ctrl;
    setErreur(null);
    try {
      const liste = await listerClients({ signal: ctrl.signal });
      setClients(liste);
      /* Premier client sélectionné par défaut, ou on garde la sélection s'il existe toujours */
      setCourant(id => (liste.some(c => c.id === id) ? id : liste[0]?.id ?? null));
    } catch (err) {
      if (err.name !== "AbortError") setErreur(err.message);
    }
  }, []);

  useEffect(() => {
    charger();
    return () => enCours.current?.abort();
  }, [charger]);

  /* Fiche rechargée après une modification ou un rafraîchissement INSEE :
     la ligne de la liste suit (raison sociale, NAF, dirigeant). */
  const majClient = useCallback(fiche => {
    setClients(liste => liste?.map(c => (c.id === fiche.id
      ? {
        ...c,
        company_name: fiche.company_name,
        naf_code: fiche.naf_code,
        dirigeant: fiche.dirigeant ? { first_name: fiche.dirigeant.first_name, name: fiche.dirigeant.name } : null
      }
      : c)));
  }, []);

  return (
    <PageShell
      section="Pilotage"
      title="Clients / Entreprises"
      actions={<Link className="btn" href="/nouveau-dossier"><Icon name="ajouter" /> Nouvel audit</Link>}
    >
      <Note tone="blue" ico="info" className="mb">
        La fiche <b>Client</b> est pérenne et indépendante des audits : un même SIREN peut porter plusieurs{" "}
        <b>Dossiers</b> dans le temps (audit initial, puis audit de suivi). Le SIREN est unique sur le Client,
        le SIRET est porté par chaque Dossier.
      </Note>

      {erreur && (
        <Note tone="gold" ico="!" className="mb">
          Liste des clients indisponible : {erreur}{" "}
          <button className="btn btn-ghost btn-s" type="button" onClick={charger}>Réessayer</button>
        </Note>
      )}

      {!clients ? (
        !erreur && <p className="muted"><Spinner /> Chargement des clients…</p>
      ) : clients.length === 0 ? (
        <Card>
          <p className="muted" style={{ margin: 0 }}>
            Aucun client pour l&apos;instant : une fiche est créée au lancement du premier audit d&apos;une entreprise.
          </p>
        </Card>
      ) : (
        <div className="clients-cols">
          <ClientList
            clients={clients}
            q={q} onQ={setQ}
            courant={courant} onSelect={setCourant}
          />
          {courant !== null && <ClientFiche key={courant} clientId={courant} onMaj={majClient} />}
        </div>
      )}
    </PageShell>
  );
}
