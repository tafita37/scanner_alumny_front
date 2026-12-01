import {
  ArrowLeft, ArrowRight, Plus, ArrowUpRight, BellRing, Building2, Calculator, ChartLine, Check,
  CircleAlert, CircleCheck, CircleHelp, CircleX, Clock, CornerDownRight, Eye, EyeOff, FileText,
  FilePlus2, FileUp, FolderOpen, Info, LayoutDashboard, LogOut, Mail, Menu, Paperclip, PenLine, Pencil,
  RefreshCw, Search, Settings, Sparkles, Trash2, TriangleAlert, X
} from "lucide-react";

/* Les icônes sont désignées par un nom court, ce qui permet de les
   référencer depuis les fichiers de données (navigation, actions du
   Copilote, tâches du tableau de bord) sans y importer de composant. */
const ICONES = {
  "nouvel-audit": FilePlus2,
  audits: FolderOpen,
  dashboard: LayoutDashboard,
  clients: Building2,
  parametres: Settings,
  veille: ChartLine,

  rapport: FileText,
  fichier: FileText,
  mail: Mail,
  recalcul: Calculator,
  rediger: PenLine,
  modifier: Pencil,
  ia: Sparkles,
  piece: Paperclip,
  deposer: FileUp,
  relance: BellRing,

  alerte: TriangleAlert,
  erreur: CircleX,
  attention: CircleAlert,
  ok: CircleCheck,
  question: CircleHelp,
  info: Info,
  horloge: Clock,

  ajouter: Plus,
  suivant: ArrowRight,
  retour: ArrowLeft,
  externe: ArrowUpRight,
  sous: CornerDownRight,
  rafraichir: RefreshCw,
  valider: Check,
  fermer: X,
  supprimer: Trash2,
  voir: Eye,
  masquer: EyeOff,
  chercher: Search,
  deconnexion: LogOut,
  menu: Menu
};

/* <Icon name="alerte" /> — taille par défaut alignée sur le corps de texte. */
export default function Icon({ name, size = 16, strokeWidth = 1.75, className = "", ...props }) {
  const Composant = ICONES[name] ?? Info;
  return (
    <Composant
      size={size}
      strokeWidth={strokeWidth}
      className={`ico ${className}`.trim()}
      aria-hidden="true"
      focusable="false"
      {...props}
    />
  );
}
