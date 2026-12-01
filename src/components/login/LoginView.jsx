"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Chip from "@/components/ui/Chip";
import { Field, Spinner } from "@/components/ui/Misc";
import Note from "@/components/ui/Note";
import { useUser } from "@/context/UserContext";
import { login } from "@/lib/api";
import Icon from "@/components/ui/Icon";

/* Page demandée avant la redirection vers la connexion (?next=/clients).
   Seuls les chemins internes sont acceptés, pour éviter une redirection
   vers un site externe (//exemple.com, https://…). */
function destination() {
  try {
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")) return next;
  } catch { /* URL illisible */ }
  return "/nouveau-dossier";
  // return "/dashboard";
}

export default function LoginView() {
  const router = useRouter();
  const { ouvrirSession, pret, estConnecte, finSession } = useUser();
  const [role, setRole] = useState("Admin");
  const [mail, setMail] = useState("");
  const [pwd, setPwd] = useState("");
  const [visible, setVisible] = useState(false);
  const [resterConnecte, setResterConnecte] = useState(true);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  /* Déjà connecté → inutile de rester sur la page de connexion */
  useEffect(() => {
    if (pret && estConnecte && !enCours) router.replace(destination());
  }, [pret, estConnecte, enCours, router]);

  /* Raccourci de démo : pré-remplit l'e-mail. Le rôle réel est
     désormais déterminé par le backend (is_staff → Admin). */
  const choisirRole = r => {
    setRole(r.role);
    setMail(r.mail);
    setErreur("");
  };

  const soumettre = async e => {
    e.preventDefault();
    if (enCours) return;
    setErreur("");
    setEnCours(true);
    try {
      const reponse = await login(mail.trim(), pwd);
      ouvrirSession(reponse, resterConnecte);
      router.replace(destination());
    } catch (err) {
      setErreur(err.message || "Connexion impossible.");
      setEnCours(false);
    }
  };

  /* Session pas encore relue, ou déjà connecté (redirection en cours) :
     le formulaire n'apparaît pas, pour ne pas le montrer à un utilisateur connecté. */
  if (!pret || (estConnecte && !enCours)) {
    return (
      <div className="auth-wait" role="status" aria-live="polite">
        <Spinner />
        <span className="muted small">Vérification de la session…</span>
      </div>
    );
  }

  return (
    <main className="login">
      <aside className="login-side">
        <div className="login-brand">
          <span className="brand-mark">
            <Image src="/brand/alumny-symbole.png" alt="" width={30} height={30} priority />
          </span>
          <span>
            <span className="brand-name">Alumny</span><br />
            <span className="brand-sub">Scanner et Copilote</span>
          </span>
        </div>

        <div className="login-pitch">
          <h2>L&apos;outil interne des consultants Alumny</h2>
          <p className="hand">Déployons ensemble</p>
          <p>
            Dépôt des devis, factures et bilans, calcul de la perte sèche par secteur,
            puis rapport d&apos;audit prêt à remettre au client.
          </p>
        </div>

        <p className="login-side-foot">Le client final ne reçoit que le rapport PDF.</p>
      </aside>

      <div className="login-main">
        <div className="login-col">
          <Image
            className="login-logo" src="/brand/logo-alumny.png" alt="Alumny — Déployons ensemble"
            width={813} height={288} priority
          />

          <div className="login-box">
            <h1>Connexion</h1>
            <p className="muted">Scanner &amp; Copilote — accès réservé aux consultants Alumny.</p>

            <form className="col login-fields" onSubmit={soumettre}>
              <Field label="E-mail professionnel" htmlFor="mail">
                <input
                  type="email" id="mail" autoComplete="username"
                  required disabled={enCours} autoFocus
                  value={mail} onChange={e => setMail(e.target.value)}
                />
              </Field>

              <div className="field">
                <div className="row-between">
                  <label className="lbl" htmlFor="pwd">Mot de passe</label>
                  <a href="#" className="small">Mot de passe oublié ?</a>
                </div>
                <div className="pwd-wrap">
                  <input
                    type={visible ? "text" : "password"} id="pwd" autoComplete="current-password"
                    required disabled={enCours}
                    value={pwd} onChange={e => setPwd(e.target.value)}
                  />
                  <button
                    type="button" className="pwd-eye"
                    title={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    onClick={() => setVisible(v => !v)}
                  >
                    <Icon name={visible ? "masquer" : "voir"} size={17} />
                  </button>
                </div>
              </div>

              {!erreur && finSession === "expiree" && (
                <Note tone="gold" ico="horloge">Votre session a expiré. Merci de vous reconnecter.</Note>
              )}
              {erreur && <Note tone="bad" ico="alerte">{erreur}</Note>}

              <button
                className={"btn login-submit" + (enCours ? " is-loading" : "")} id="submit" type="submit"
                disabled={enCours}
              >
                {enCours ? <><Spinner /> Connexion…</> : "Se connecter"}
              </button>
            </form>
          </div>

          <p className="login-legal">
            Données personnelles : les champs nominatifs sont conservés 3 ans à compter du dernier dossier
            (politique interne Alumny, inspirée des recommandations de la CNIL).
          </p>
        </div>
      </div>
    </main>
  );
}
