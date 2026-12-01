"use client";

import { useState } from "react";
import Link from "next/link";
import { decimal, fmtEur, groupe } from "@/lib/format";
import { lienDossier, refAudit } from "@/lib/dossiers";
import { dateCourte, libelleStatut } from "@/lib/dashboard";
import { evolution, formatSiren, formatSiret, nomDirigeantClient } from "@/lib/clients";
import Badge, { StatusBadge } from "@/components/ui/Badge";
import Note from "@/components/ui/Note";
import { Divider, Table, TableWrap } from "@/components/ui/Misc";

const vide = <span className="faint">—</span>;

/* Liste de définitions à trois colonnes (deux puis une sur petit écran). */
export function Dl({ items, className = "" }) {
  return (
    <div className={`dl ${className}`.trim()}>
      {items.map(([k, v]) => (
        <div key={k}>
          <div className="dl-k">{k}</div>
          <div className="dl-v">{v ?? vide}</div>
        </div>
      ))}
    </div>
  );
}

/* client : réponse de GET /api/companies/clients/<id>/ */
export function PanneauIdentite({ client }) {
  const dernier = client.audits[0] ?? null;
  const dirigeant = client.dirigeant;

  return (
    <div>
      <Dl items={[
        ["Raison sociale", <b>{client.company_name}</b>],
        ["SIREN (unique)", <span className="mono">{formatSiren(client.siren_number)}</span>],
        ["Code NAF (API)", client.naf_code],
        ["Secteur Alumny", <>{client.secteur.name} <span className="hint">(≠ code NAF)</span></>],
        ["Forme juridique (API)", client.company_type?.label],
        ["Commune (API)", client.city ? `${client.city.name} (${client.city.department_code})` : null],
        ["Date de création", dateCourte(client.creation_date)],
        ["Effectif (dernier audit)", dernier && dernier.head_count !== null
          ? `${groupe(dernier.head_count)} salariés · ${dernier.publication_year}` : null],
        ["CA publié (dernier audit)", dernier && dernier.revenue !== null
          ? `${fmtEur(dernier.revenue)} · ${dernier.publication_year}` : null],
        ["Dernier audit", dernier ? dateCourte(dernier.audit_date) : null]
      ]} />

      <Divider />

      <h3>Dirigeant</h3>
      {dirigeant ? (
        <Dl className="mt-s" items={[
          ["Nom", nomDirigeantClient(dirigeant)],
          ["Fonction", dirigeant.job_title || null],
          ["E-mail", dirigeant.email ? <a href={`mailto:${dirigeant.email}`}>{dirigeant.email}</a> : null],
          ["Téléphone", dirigeant.phone_number || null]
        ]} />
      ) : (
        <p className="small muted">Aucun dirigeant enregistré pour ce client.</p>
      )}
      <p className="hint mt-s">
        Les champs marqués « API » viennent de l&apos;INSEE et se mettent à jour avec « Rafraîchir depuis
        l&apos;API ». Le secteur Alumny reste celui choisi à la création et ne se modifie pas.
      </p>
    </div>
  );
}

/* Ligne du tableau de comparaison : valeur du premier audit, du dernier, et évolution */
function LigneComparaison({ label, avant, apres, format, baisseFavorable = false }) {
  const pct = evolution(avant, apres);
  let couleur;
  if (pct !== null && Math.round(pct) !== 0) {
    couleur = (pct < 0) === baisseFavorable ? "var(--ok)" : "var(--bad)";
  }
  return (
    <tr>
      <td>{label}</td>
      <td className="right nowrap">{avant !== null && avant !== undefined ? format(avant) : vide}</td>
      <td className="right nowrap">{apres !== null && apres !== undefined ? format(apres) : vide}</td>
      <td className="right nowrap">
        {pct === null ? vide : (
          <b style={{ color: couleur }}>{pct > 0 ? "+" : ""}{decimal(pct, 0)} %</b>
        )}
      </td>
    </tr>
  );
}

/* Comparaison du premier audit (le plus ancien) et du dernier (le plus récent) */
function Comparaison({ premier, dernier }) {
  return (
    <TableWrap className="mt-s">
      <Table>
        <thead>
          <tr>
            <th />
            <th className="right">{refAudit(premier.audit_id)} · {dateCourte(premier.audit_date)}</th>
            <th className="right">{refAudit(dernier.audit_id)} · {dateCourte(dernier.audit_date)}</th>
            <th className="right">Évolution</th>
          </tr>
        </thead>
        <tbody>
          <LigneComparaison
            label="Perte annuelle estimée" avant={premier.perte_annuelle} apres={dernier.perte_annuelle}
            format={fmtEur} baisseFavorable
          />
          <LigneComparaison
            label="Score de santé" avant={premier.score_sante} apres={dernier.score_sante}
            format={v => `${v}/100`}
          />
          <LigneComparaison
            label="Chiffre d'affaires" avant={premier.revenue} apres={dernier.revenue} format={fmtEur}
          />
          <LigneComparaison
            label="Bénéfice" avant={premier.profit} apres={dernier.profit} format={fmtEur}
          />
          <LigneComparaison
            label="Effectif" avant={premier.head_count} apres={dernier.head_count} format={groupe}
          />
        </tbody>
      </Table>
    </TableWrap>
  );
}

/* client : réponse de GET /api/companies/clients/<id>/ (audits du plus récent au plus ancien) */
export function PanneauHistorique({ client }) {
  const [comparer, setComparer] = useState(false);
  const audits = client.audits;

  if (audits.length === 0) {
    return <p className="small muted">Aucun audit pour ce client.</p>;
  }

  const dernier = audits[0];
  const premier = audits[audits.length - 1];
  const partielle = premier.perte_partielle || dernier.perte_partielle;

  return (
    <div>
      <ul className="timeline">
        {audits.map(a => {
          const ref = refAudit(a.audit_id);
          return (
            <li key={a.audit_id}>
              <div className="tl-date">
                {dateCourte(a.audit_date)} · SIRET <span className="mono">{formatSiret(a.siret_number)}</span>
                {" · "}comptes {a.publication_year}
              </div>
              <div className="tl-title">{ref} — {client.secteur.name}</div>
              <div className="row gap-s wrap mt-s">
                <StatusBadge statut={libelleStatut(a.statut)} />
                {a.score_sante !== null && <Badge tone="gold">Score {a.score_sante}/100</Badge>}
                {a.perte_annuelle !== null && (
                  <Badge tone="ink">
                    Perte {fmtEur(a.perte_annuelle)}{a.perte_partielle ? " (partielle)" : ""}
                  </Badge>
                )}
                <Link className="btn btn-ghost btn-s" href={lienDossier(ref, a.etape)}>Ouvrir le dossier</Link>
              </div>
            </li>
          );
        })}
      </ul>

      {audits.length > 1 ? (
        <>
          <Note tone="gold" ico="externe" className="mt">
            {premier.perte_annuelle !== null && dernier.perte_annuelle !== null ? (
              <>
                {audits.length} audits sur ce client : la perte estimée passe de{" "}
                <b>{fmtEur(premier.perte_annuelle)}</b> ({refAudit(premier.audit_id)}) à{" "}
                <b>{fmtEur(dernier.perte_annuelle)}</b> ({refAudit(dernier.audit_id)})
                {partielle ? ", estimation partielle" : ""}.
              </>
            ) : (
              <>{audits.length} audits sur ce client : la perte n&apos;est pas encore calculée sur les deux audits comparés.</>
            )}
            <button
              className="btn btn-s btn-gold" type="button" style={{ marginLeft: 8 }}
              onClick={() => setComparer(v => !v)} aria-expanded={comparer}
            >
              {comparer ? "Masquer la comparaison" : "Comparer les audits"}
            </button>
          </Note>
          {comparer && <Comparaison premier={premier} dernier={dernier} />}
        </>
      ) : (
        <p className="hint">
          Un seul audit pour ce client — la comparaison d&apos;évolution sera disponible au prochain audit de suivi.
        </p>
      )}
    </div>
  );
}
