"use client";

import { useAnimatedNumber } from "@/lib/hooks";
import { groupe } from "@/lib/format";

/* Indicateur clé du tableau de bord, avec compteur animé au montage.
   valeur null (non calculable) → « — ». */
export default function KpiCard({ label, valeur, suffixe = "", pied }) {
  const anime = useAnimatedNumber(valeur ?? 0);

  return (
    <article className="card kpi reveal">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{valeur === null || valeur === undefined ? "—" : <>{groupe(anime)}{suffixe}</>}</div>
      <div className="kpi-foot">{pied}</div>
    </article>
  );
}
