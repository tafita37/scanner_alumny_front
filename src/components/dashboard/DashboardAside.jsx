"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Card, { CardHead } from "@/components/ui/Card";
import { Bar } from "@/components/ui/Misc";
import { lienDossier, refAudit } from "@/lib/dossiers";
import { dateCourte, motifATraiter } from "@/lib/dashboard";
import Icon from "@/components/ui/Icon";

const TEINTES = { BTP: undefined, Services: "sky", Industrie: "gold" };

/* aTraiter, repartition : champs a_traiter et repartition_secteurs de GET /api/companies/dashboard/ ;
   total : nombre total d'audits (base des pourcentages). */
export default function DashboardAside({ aTraiter, repartition, total }) {
  /* Les barres partent de 0 pour rejouer l'animation de la maquette. */
  const [rempli, setRempli] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setRempli(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <aside className="col gap-l">
      <Card tint="blue">
        <CardHead><h3>À traiter en priorité</h3></CardHead>
        {aTraiter.length === 0 ? (
          <p className="small muted">Aucun dossier en attente d&apos;une action.</p>
        ) : (
          <ul className="todo">
            {aTraiter.map(t => {
              const m = motifATraiter(t.motif, t.nb);
              return (
                <li key={t.audit_id}>
                  <span className="todo-ico"><Icon name={m.ico} /></span>
                  <span className="grow">
                    <b>{t.company_name}</b><br />
                    <span className="small muted">
                      {m.texte}{t.depuis ? ` — depuis le ${dateCourte(t.depuis)}` : ""}
                    </span>
                  </span>
                  <Link className="btn btn-soft btn-s" href={lienDossier(refAudit(t.audit_id), m.etape)}>{m.cta}</Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <CardHead><h3>Répartition par secteur</h3></CardHead>
        <div className="sect-bars">
          {repartition.map(({ secteur, nb }) => {
            const pct = total > 0 ? Math.round(nb / total * 100) : 0;
            return (
              <div className="sect-row" key={secteur}>
                <div className="row"><span>{secteur}</span><b>{nb} dossier{nb > 1 ? "s" : ""}</b></div>
                <Bar value={rempli ? pct : 0} tint={TEINTES[secteur]} />
              </div>
            );
          })}
        </div>
        <p className="hint mt-s">Tous les dossiers, tous statuts confondus.</p>
      </Card>
    </aside>
  );
}
