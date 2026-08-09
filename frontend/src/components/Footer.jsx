import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Facebook, Instagram } from "lucide-react";
import WaxStrip from "./WaxStrip";

export default function Footer() {
  return (
    <footer className="mt-20 bg-cayor-night text-cayor-sand">
      <WaxStrip />
      <div className="container-shop py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cayor-gold text-cayor-night font-display font-bold text-lg">C</span>
            <span className="font-display font-bold text-xl">Cayor<span className="text-cayor-gold">Shop</span></span>
          </div>
          <p className="text-sm text-cayor-sand/70 leading-relaxed">
            Le meilleur de l'import, sélectionné avec soin et livré chez vous, à Thiès et dans toute la région.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" aria-label="Facebook" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-cayor-gold hover:text-cayor-night transition-colors"><Facebook size={15} /></a>
            <a href="#" aria-label="Instagram" className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-cayor-gold hover:text-cayor-night transition-colors"><Instagram size={15} /></a>
          </div>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-cayor-gold">Boutique</h4>
          <ul className="space-y-2 text-sm text-cayor-sand/75">
            <li><Link to="/boutique" className="hover:text-white">Tous les produits</Link></li>
            <li><Link to="/boutique?featured=1" className="hover:text-white">Nos sélections</Link></li>
            <li><Link to="/fidelite" className="hover:text-white">Programme de fidélité</Link></li>
            <li><Link to="/suivi-commande" className="hover:text-white">Suivre ma commande</Link></li>
            <li><Link to="/mes-commandes" className="hover:text-white">Historique commandes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-cayor-gold">Informations</h4>
          <ul className="space-y-2 text-sm text-cayor-sand/75">
            <li><Link to="/a-propos" className="hover:text-white">À propos de CayorShop</Link></li>
            <li><Link to="/contact" className="hover:text-white">Nous contacter</Link></li>
            <li><Link to="/admin/login" className="hover:text-white">Espace administrateur</Link></li>
            <li><Link to="/livreur/login" className="hover:text-white">Espace livreur</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide text-cayor-gold">Contact</h4>
          <ul className="space-y-3 text-sm text-cayor-sand/75">
            <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> Avenue L. S. Senghor, Thiès, Sénégal</li>
            <li className="flex items-center gap-2"><Phone size={16} className="shrink-0" /> +221 77 123 45 67</li>
            <li className="flex items-center gap-2"><Mail size={16} className="shrink-0" /> contact@cayorshop.sn</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shop py-4 text-xs text-cayor-sand/60 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} CayorShop — Projet réalisé dans le cadre d'une Licence Professionnelle.</p>
          <p>Conçu et développé à Thiès, Sénégal 🇸🇳</p>
        </div>
      </div>
    </footer>
  );
}
