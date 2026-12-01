"use client";

import { useState } from "react";
import { modifierDirigeantClient } from "@/lib/api";
import { formatSiren, nomDirigeantClient } from "@/lib/clients";
import { ModalActions } from "@/components/ui/Modal";
import Note from "@/components/ui/Note";
import { Field, Spinner } from "@/components/ui/Misc";

/* Premier message d'erreur d'un champ dans une réponse 400 de DRF ({ email: ["…"] }) */
const erreurChamp = (data, champ) => (Array.isArray(data?.[champ]) ? data[champ][0] : null);

/* Modification de la fiche : seules les coordonnées du dirigeant sont modifiables.
   Raison sociale, SIREN et NAF viennent de l'INSEE ; le secteur Alumny est figé.
   onEnregistre(fiche) reçoit la fiche complète renvoyée par l'API. */
export function ModaleEdition({ client, onClose, onEnregistre }) {
  const dirigeant = client.dirigeant;
  const [email, setEmail] = useState(dirigeant?.email ?? "");
  const [tel, setTel] = useState(dirigeant?.phone_number ?? "");
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);

  const enregistrer = async e => {
    e.preventDefault();
    /* Seuls les champs modifiés sont envoyés (PATCH partiel) */
    const body = {};
    if (email.trim() !== (dirigeant?.email ?? "")) body.email = email.trim();
    if (tel.trim() !== (dirigeant?.phone_number ?? "")) body.phone_number = tel.trim();
    if (Object.keys(body).length === 0) {
      onClose();
      return;
    }

    setEnvoi(true);
    setErreurs({});
    try {
      onEnregistre(await modifierDirigeantClient(client.id, body));
    } catch (err) {
      const errEmail = erreurChamp(err.data, "email");
      const errTel = erreurChamp(err.data, "phone_number");
      setErreurs(errEmail || errTel ? { email: errEmail, phone: errTel } : { general: err.message });
      setEnvoi(false);
    }
  };

  return (
    <form onSubmit={enregistrer} noValidate>
      <h2>Modifier la fiche client</h2>
      <p className="small muted">
        Seules les coordonnées du dirigeant se modifient ici. Raison sociale, SIREN et code NAF viennent de
        l&apos;INSEE (bouton « Rafraîchir depuis l&apos;API ») ; le secteur Alumny est figé.
      </p>
      <div className="form-grid mt">
        <Field label="Raison sociale"><input type="text" value={client.company_name} disabled /></Field>
        <Field label="SIREN"><input type="text" value={formatSiren(client.siren_number)} disabled /></Field>
        <Field label="Dirigeant">
          <input type="text" value={[nomDirigeantClient(dirigeant), dirigeant?.job_title].filter(Boolean).join(" · ")} disabled />
        </Field>
        <Field label="E-mail du dirigeant" htmlFor="client-email" error={erreurs.email}>
          <input
            id="client-email" type="email" maxLength={50} autoComplete="off"
            value={email} onChange={e => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Téléphone" htmlFor="client-tel" error={erreurs.phone}>
          <input
            id="client-tel" type="tel" maxLength={50} autoComplete="off"
            value={tel} onChange={e => setTel(e.target.value)}
          />
        </Field>
      </div>

      <Note ico="ⓘ" className="mt">
        Si ce dirigeant est rattaché à plusieurs entreprises, ses nouvelles coordonnées valent pour toutes.
      </Note>

      {erreurs.general && (
        <Note tone="gold" ico="!" className="mt">Enregistrement impossible : {erreurs.general}</Note>
      )}

      <ModalActions>
        <button className="btn btn-ghost" type="button" onClick={onClose} disabled={envoi}>Annuler</button>
        <button className="btn" type="submit" disabled={envoi}>
          {envoi ? <><Spinner /> Enregistrement…</> : "Enregistrer"}
        </button>
      </ModalActions>
    </form>
  );
}
