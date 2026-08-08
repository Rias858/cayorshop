import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-shop py-24 text-center">
      <p className="font-display text-6xl font-bold text-cayor-blue dark:text-cayor-gold mb-3">404</p>
      <h1 className="text-xl font-semibold mb-2">Page introuvable</h1>
      <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-6">La page que vous recherchez n'existe pas ou a été déplacée.</p>
      <Link to="/" className="btn-primary"><Home size={16} /> Retour à l'accueil</Link>
    </div>
  );
}
