import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="container-shop py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-4" />
        <h1 className="text-xl font-semibold mb-2">Votre panier est vide</h1>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-6">
          Parcourez notre catalogue et ajoutez vos produits préférés.
        </p>
        <Link to="/boutique" className="btn-primary">Découvrir la boutique</Link>
      </div>
    );
  }

  return (
    <div className="container-shop py-8">
      <h1 className="text-2xl sm:text-3xl font-bold font-display mb-6">Mon panier</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div key={item.id} className="card p-3 sm:p-4 flex items-center gap-4">
              <img src={item.image} alt={item.name} className="h-20 w-20 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <Link to={`/produit/${item.slug}`} className="font-semibold text-sm hover:text-cayor-blue dark:hover:text-cayor-gold line-clamp-2">
                  {item.name}
                </Link>
                <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mt-1">{formatPrice(item.price)}</p>
              </div>
              <div className="flex items-center border border-black/10 dark:border-cayor-borderDark rounded-md shrink-0">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10">
                  <Minus size={13} />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10">
                  <Plus size={13} />
                </button>
              </div>
              <p className="hidden sm:block w-24 text-right font-semibold text-sm shrink-0">
                {formatPrice(item.price * item.quantity)}
              </p>
              <button
                onClick={() => removeFromCart(item.id)}
                className="text-cayor-coral hover:bg-cayor-coral/10 p-2 rounded-md shrink-0"
                aria-label="Retirer du panier"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Résumé */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h2 className="font-semibold mb-4">Résumé de la commande</h2>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-cayor-charcoal/70 dark:text-cayor-sand/70">Sous-total</span>
              <span className="font-medium">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mb-4">
              Frais de livraison calculés à l'étape suivante selon votre commune.
            </p>
            <div className="border-t border-black/10 dark:border-cayor-borderDark pt-4 flex justify-between mb-5">
              <span className="font-semibold">Total estimé</span>
              <span className="font-display font-bold text-lg">{formatPrice(subtotal)}</span>
            </div>
            <Link to="/commande" className="btn-primary w-full">
              Passer la commande <ArrowRight size={16} />
            </Link>
            <Link to="/boutique" className="btn-outline w-full mt-2.5">
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
