import Icon from "@/components/ui/Icon";

/* Encadré explicatif : <Note tone="gold" ico="alerte">…</Note> — ico : nom d'icône (voir ui/Icon). */
export default function Note({ tone, ico, className = "", children }) {
  const classes = ["note", tone ? `note-${tone}` : "", className].filter(Boolean).join(" ");
  return (
    <div className={classes}>
      {ico && <Icon name={ico} size={18} className="note-ico" />}
      <span>{children}</span>
    </div>
  );
}
