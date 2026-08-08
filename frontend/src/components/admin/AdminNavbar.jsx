import { Menu, LogOut, ExternalLink } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../ThemeToggle";
import { useNavigate } from "react-router-dom";

export default function AdminNavbar({ onMenuClick, title }) {
  const { admin, logoutAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-20 bg-white/90 dark:bg-cayor-ink/90 backdrop-blur border-b border-black/5 dark:border-white/10">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3.5">
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} className="lg:hidden"><Menu size={20} /></button>
          <h1 className="font-semibold text-lg">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" rel="noreferrer" className="hidden sm:inline-flex btn-outline !py-1.5 !px-3 text-xs">
            <ExternalLink size={13} /> Voir le site
          </a>
          <ThemeToggle />
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-black/10 dark:border-white/10">
            <div className="text-right">
              <p className="text-xs font-semibold leading-tight">{admin?.name}</p>
              <p className="text-[10px] text-cayor-charcoal/50 dark:text-cayor-sand/50">{admin?.role}</p>
            </div>
          </div>
          <button
            onClick={() => { logoutAdmin(); navigate("/admin/login"); }}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-cayor-coral"
            title="Se déconnecter"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
