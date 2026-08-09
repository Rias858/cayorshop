import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, ShoppingCart, User, Menu, X, MapPin, Phone } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { itemCount } = useCart();
  const { customer, logoutCustomer } = useAuth();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(query.trim() ? `/boutique?search=${encodeURIComponent(query.trim())}` : "/boutique");
  }

  const navLinks = [
    { to: "/", label: "Accueil" },
    { to: "/boutique", label: "Boutique" },
    { to: "/fidelite", label: "Fidélité" },
    { to: "/a-propos", label: "À propos" },
    { to: "/contact", label: "Contact" },
    { to: "/suivi-commande", label: "Suivre ma commande" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-cayor-ink/90 backdrop-blur border-b border-black/5 dark:border-white/10">
      {/* Bandeau d'information */}
      <div className="hidden md:block bg-cayor-night text-cayor-sand/90 text-xs">
        <div className="container-shop flex items-center justify-between py-1.5">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5"><MapPin size={12}/> Livraison rapide sur Thiès et environs</span>
            <span className="inline-flex items-center gap-1.5"><Phone size={12}/> +221 77 123 45 67</span>
          </div>
          <span>Paiement à la livraison · Wave · Orange Money</span>
        </div>
      </div>

      <div className="container-shop">
        <div className="flex items-center gap-4 py-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cayor-blue text-white font-display font-bold text-lg group-hover:bg-cayor-night transition-colors">
              C
            </span>
            <span className="font-display font-bold text-xl leading-none tracking-tight">
              Cayor<span className="text-cayor-gold">Shop</span>
            </span>
          </Link>

          {/* Recherche (desktop) */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-4">
            <div className="relative w-full">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un produit importé..."
                className="input-field pl-10 py-2"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cayor-charcoal/40 dark:text-cayor-sand/40" size={17} />
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1.5 ml-auto">
            <ThemeToggle className="hidden sm:inline-flex" />

            <div className="relative hidden sm:block">
              <button
                onClick={() => setAccountOpen((v) => !v)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              >
                <User size={17} />
                <span className="max-w-[100px] truncate">{customer ? customer.name.split(" ")[0] : "Compte"}</span>
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-lg card p-1.5 animate-fadeInUp">
                  {customer ? (
                    <>
                      <Link to="/mon-compte" className="block rounded-md px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10">Mon profil</Link>
                      <Link to="/mes-commandes" className="block rounded-md px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10">Mes commandes</Link>
                      <button
                        onClick={() => { logoutCustomer(); navigate("/"); }}
                        className="w-full text-left rounded-md px-3 py-2 text-sm text-cayor-coral hover:bg-cayor-coral/10"
                      >
                        Se déconnecter
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/connexion" className="block rounded-md px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10">Se connecter</Link>
                      <Link to="/inscription" className="block rounded-md px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/10">Créer un compte</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            <Link
              to="/panier"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              aria-label="Panier"
            >
              <ShoppingCart size={19} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-cayor-coral px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            <button
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Navigation (desktop) */}
        <nav className="hidden md:flex items-center gap-6 pb-3 text-sm font-medium">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`transition-colors hover:text-cayor-blue dark:hover:text-cayor-gold ${
                location.pathname === l.to ? "text-cayor-blue dark:text-cayor-gold font-semibold" : "text-cayor-charcoal/75 dark:text-cayor-sand/75"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="md:hidden border-t border-black/5 dark:border-white/10 bg-white dark:bg-cayor-ink px-4 py-4 space-y-4 animate-fadeInUp">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher..."
              className="input-field pl-10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-cayor-charcoal/40 dark:text-cayor-sand/40" size={17} />
          </form>
          <nav className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} className="rounded-md px-2 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-between border-t border-black/5 dark:border-white/10 pt-3">
            <div className="flex gap-2">
              {customer ? (
                <>
                  <Link to="/mon-compte" className="btn-outline !px-3 !py-1.5 text-xs">Mon compte</Link>
                  <button onClick={() => { logoutCustomer(); navigate("/"); }} className="btn-outline !px-3 !py-1.5 text-xs">Déconnexion</button>
                </>
              ) : (
                <>
                  <Link to="/connexion" className="btn-outline !px-3 !py-1.5 text-xs">Connexion</Link>
                  <Link to="/inscription" className="btn-primary !px-3 !py-1.5 text-xs">Inscription</Link>
                </>
              )}
            </div>
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
