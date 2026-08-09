import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar from "../components/admin/AdminNavbar";

const TITLES = {
  "/admin": "Tableau de bord",
  "/admin/produits": "Gestion des produits",
  "/admin/categories": "Gestion des catégories",
  "/admin/commandes": "Gestion des commandes",
  "/admin/livreurs": "Équipe de livraison",
  "/admin/avis": "Modération des avis",
  "/admin/messages": "Messages de contact",
  "/admin/fidelite": "Programme de fidélité",
  "/admin/clients": "Clients",
  "/admin/parametres": "Paramètres de la boutique",
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const title =
    TITLES[location.pathname] ||
    (location.pathname.startsWith("/admin/produits") ? "Gestion des produits" :
     location.pathname.startsWith("/admin/commandes") ? "Détail de la commande" :
     "CayorShop Admin");

  return (
    <div className="flex min-h-screen bg-cayor-sand dark:bg-cayor-ink">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 min-w-0">
        <AdminNavbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
