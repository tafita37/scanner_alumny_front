"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SECTEURS } from "@/data/al";
import { lienDossier, refAudit } from "@/lib/dossiers";
import { dateCourte, libelleStatut, STATUTS_DASHBOARD } from "@/lib/dashboard";
import { fmtEur } from "@/lib/format";
import Card, { CardHead } from "@/components/ui/Card";
import Badge, { StatusBadge } from "@/components/ui/Badge";
import Chip from "@/components/ui/Chip";
import { Table, TableWrap } from "@/components/ui/Misc";
import Icon from "@/components/ui/Icon";

/* dossiers : champ `dossiers` de GET /api/companies/dashboard/ */
export default function DossiersTable({ dossiers }) {
  const [secteur, setSecteur] = useState("tous");
  const [statut, setStatut] = useState("tous");
  const [q, setQ] = useState("");

  const liste = useMemo(() => {
    const requete = q.toLowerCase().trim();
    return dossiers.filter(d =>
      (secteur === "tous" || d.secteur === secteur) &&
      (statut === "tous" || d.statut === statut) &&
      (requete === "" ||
        `${d.company_name} ${refAudit(d.audit_id)} ${d.siret_number}`.toLowerCase().includes(requete))
    );
  }, [dossiers, secteur, statut, q]);

  return (
    <Card>
      <CardHead>
        <h2>Dossiers</h2>
        <input
          type="search" className="head-search" placeholder="Rechercher un client, une référence…"
          value={q} onChange={e => setQ(e.target.value)}
        />
      </CardHead>

      <div className="row gap-s wrap mb">
        <Chip active={secteur === "tous"} onClick={() => setSecteur("tous")}>Tous secteurs</Chip>
        {SECTEURS.map(s => (
          <Chip key={s} active={secteur === s} onClick={() => setSecteur(s)}>{s}</Chip>
        ))}
        <span className="v-sep" />
        <select
          className="select-auto is-wide" value={statut} aria-label="Filtrer par statut"
          onChange={e => setStatut(e.target.value)}
        >
          <option value="tous">Tous les statuts</option>
          {Object.entries(STATUTS_DASHBOARD).map(([cle, label]) => <option key={cle} value={cle}>{label}</option>)}
        </select>
      </div>

      <TableWrap>
        <Table>
          <thead>
            <tr>
              <th>Référence</th><th>Client</th><th>Secteur</th><th>Statut</th>
              <th className="right">Score</th><th className="right">Fuite estimée</th>
              <th>MAJ</th><th />
            </tr>
          </thead>
          <tbody>
            {liste.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={8}>
                  {dossiers.length === 0 ? "Aucun dossier pour l'instant." : "Aucun dossier ne correspond à ces filtres."}
                </td>
              </tr>
            ) : liste.map(d => {
              const ref = refAudit(d.audit_id);
              return (
                <tr key={d.audit_id}>
                  <td className="ref">{ref}</td>
                  <td>
                    <span className="cell-strong">{d.company_name}</span><br />
                    <span className="tiny faint mono">{d.siret_number}</span>
                  </td>
                  <td>{d.secteur ? <Badge tone="sky">{d.secteur}</Badge> : <span className="faint">—</span>}</td>
                  <td><StatusBadge statut={libelleStatut(d.statut)} /></td>
                  <td className="right">
                    {d.score_sante !== null
                      ? <><b>{d.score_sante}</b><span className="faint">/100</span></>
                      : <span className="faint">—</span>}
                  </td>
                  <td className="right nowrap">
                    {d.perte_annuelle !== null ? (
                      <>
                        <b style={{ color: "var(--gold)" }}>{fmtEur(d.perte_annuelle)}</b>
                        {d.perte_partielle && (
                          <><br /><span className="tiny faint" title="Certaines composantes de la perte n'ont pas pu être calculées">partielle</span></>
                        )}
                      </>
                    ) : <span className="faint">—</span>}
                  </td>
                  <td className="small faint nowrap">{dateCourte(d.derniere_activite) ?? "—"}</td>
                  <td>
                    <div className="tbl-actions">
                      <Link className="btn btn-icon" href={lienDossier(ref, d.etape)} title="Ouvrir le dossier" aria-label="Ouvrir le dossier"><Icon name="suivant" /></Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </TableWrap>

      <p className="hint mt-s">
        {liste.length} dossier{liste.length > 1 ? "s" : ""} affiché{liste.length > 1 ? "s" : ""} sur {dossiers.length}.
      </p>
    </Card>
  );
}
