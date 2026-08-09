import { NavLink } from "react-router-dom";
import { LayoutDashboard, Package, FolderTree, ShoppingBag, Users, Settings, X, MessageSquareText, Inbox, Bike, Sparkles } from "lucide-react";

const links = [
  { to: "/admin", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/admin/produits", label: "Produits", icon: Package },
  { to: "/admin/categories", label: "Catégories", icon: FolderTree },
  { to: "/admin/commandes", label: "Commandes", icon: ShoppingBag },
  { to: "/admin/livreurs", label: "Livreurs", icon: Bike },
  { to: "/admin/avis", label: "Avis", icon: MessageSquareText },
  { to: "/admin/messages", label: "Messages", icon: Inbox },
  { to: "/admin/fidelite", label: "Fidélité", icon: Sparkles },
  { to: "/admin/clients", label: "Clients", icon: Users },
  { to: "/admin/parametres", label: "Paramètres", icon: Settings },
];

export default function AdminSidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-cayor-night text-cayor-sand flex flex-col
                    transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}
      >
        <div className="wax-strip" />
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cayor-gold text-cayor-night font-display font-bold text-lg">C</span>
            <div>
              <p className="font-display font-bold leading-none">CayorShop</p>
              <p className="text-[11px] text-cayor-sand/50 mt-0.5">Espace administrateur</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-cayor-sand/70"><X size={20} /></button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? "bg-cayor-gold text-cayor-night" : "text-cayor-sand/75 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <l.icon size={17} />
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 text-[11px] text-cayor-sand/40">
          CayorShop Admin v1.0 — Licence Pro 2026
        </div>
      </aside>
    </>
  );
}
