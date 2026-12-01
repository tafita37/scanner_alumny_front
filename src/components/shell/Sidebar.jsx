"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV } from "@/data/al";
import { useUser } from "@/context/UserContext";
import { logout } from "@/lib/api";
import Icon from "@/components/ui/Icon";

export default function Sidebar({ onNavigate }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, fermerSession } = useUser();

  /* Révoque le token côté serveur (au mieux) puis vide la session locale,
     même si le backend est injoignable. */
  const seDeconnecter = async () => {
    try { await logout(); } catch { /* token déjà invalide ou serveur injoignable */ }
    fermerSession("volontaire");
    router.replace("/");
  };

  return (
    <aside className="sidebar" id="sidebar">
      <Link className="brand" href="/dashboard">
        <span className="brand-mark">
          <Image src="/brand/alumny-symbole.png" alt="" width={30} height={30} priority />
        </span>
        <span className="brand-txt">
          <span className="brand-name">Alumny</span><br />
          <span className="brand-sub">Scanner &amp; Copilote</span>
        </span>
      </Link>

      <nav className="nav">
        {NAV.map((item, i) => item.g
          ? <div className="nav-group" key={`g-${i}`}>{item.g}</div>
          : (
            <Link
              key={item.id}
              href={item.href}
              title={item.label}
              className={pathname === item.href || pathname.startsWith(item.href + "/") ? "is-active" : undefined}
              onClick={onNavigate}
            >
              <Icon name={item.ico} size={18} className="nav-ico" />{item.label}
            </Link>
          ))}
      </nav>

      <div className="sidebar-foot">
        <div className="who">
          <span className="avatar">{user.initiales}</span>
          <span className="grow who-txt">
            <span className="who-name">{user.nom}</span><br />
            <span className="who-role">{user.role} · outil interne</span>
          </span>
          <button
            type="button" title="Se déconnecter" aria-label="Se déconnecter" className="who-out"
            onClick={seDeconnecter}
          >
            <Icon name="deconnexion" size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}
