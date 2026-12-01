"use client";

import { useMemo } from "react";
import { initiales } from "@/lib/format";
import { dateCourte } from "@/lib/dashboard";
import { texteRecherche } from "@/lib/clients";
import Card, { CardHead } from "@/components/ui/Card";

/* clients : réponse de GET /api/companies/clients/ */
export default function ClientList({ clients, q, onQ, courant, onSelect }) {
  const liste = useMemo(() => {
    /* Espaces ignorés pour qu'un SIREN tapé « 812 456 789 » soit retrouvé */
    const requete = q.toLowerCase().trim();
    const compacte = requete.replace(/\s+/g, "");
    if (requete === "") return clients;
    return clients.filter(c => {
      const texte = texteRecherche(c);
      return texte.includes(requete) || (compacte !== "" && texte.replace(/\s+/g, "").includes(compacte));
    });
  }, [clients, q]);

  return (
    <Card>
      <CardHead>
        <h2>Portefeuille</h2>
        <input
          type="search" className="head-search" placeholder="Nom, SIREN, dirigeant…"
          value={q} onChange={e => onQ(e.target.value)}
        />
      </CardHead>

      <ul className="client-list">
        {liste.length === 0 ? (
          <li style={{ justifyContent: "center", color: "var(--ink-faint)", cursor: "default" }}>Aucun client</li>
        ) : liste.map(c => (
          <li
            key={c.id}
            className={c.id === courant ? "is-on" : undefined}
            onClick={() => onSelect(c.id)}
            onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(c.id); } }}
            role="button"
            tabIndex={0}
            aria-pressed={c.id === courant}
          >
            <span className="cl-ini">{initiales(c.company_name)}</span>
            <span className="grow">
              <span className="cl-nom">{c.company_name}</span><br />
              <span className="cl-meta">
                {c.secteur?.name ?? "—"} · {c.nb_audits} dossier{c.nb_audits > 1 ? "s" : ""}
              </span>
            </span>
            {c.dernier_audit && (
              <span className="tiny faint nowrap" title="Date du dernier audit">{dateCourte(c.dernier_audit)}</span>
            )}
          </li>
        ))}
      </ul>

      <p className="hint mt-s">
        {liste.length} client{liste.length > 1 ? "s" : ""}
        {liste.length !== clients.length ? ` sur ${clients.length}` : ""}.
      </p>
    </Card>
  );
}
