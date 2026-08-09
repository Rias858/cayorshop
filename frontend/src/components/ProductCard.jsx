import { Link } from "react-router-dom";
import { ShoppingCart, Star } from "lucide-react";
import { formatPrice } from "../utils/format";
import { useCart } from "../context/CartContext";
import RatingBadge from "./RatingBadge";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const hasDiscount = product.compare_price && product.compare_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;
  const outOfStock = product.stock <= 0;

  function handleAdd(e) {
    e.preventDefault();
    if (outOfStock) return;
    addToCart(product, 1);
  }

  return (
    <Link
      to={`/produit/${product.slug}`}
      className="card group overflow-hidden flex flex-col transition-all hover:shadow-cardHover hover:-translate-y-0.5"
    >
      <div className="relative aspect-square overflow-hidden bg-cayor-blueSoft dark:bg-cayor-surfaceDark">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {hasDiscount && (
          <span className="badge absolute top-2.5 left-2.5 bg-cayor-coral text-white">-{discountPct}%</span>
        )}
        {product.featured === 1 && (
          <span className="badge absolute top-2.5 right-2.5 bg-cayor-gold text-cayor-night">
            <Star size={11} className="fill-cayor-night" /> Coup de cœur
          </span>
        )}
        {outOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-sm font-semibold tracking-wide">Rupture de stock</span>
          </div>
        )}
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        {product.category_name && (
          <span className="text-[11px] font-medium uppercase tracking-wide text-cayor-blue dark:text-cayor-gold/90 mb-1">
            {product.category_name}
          </span>
        )}
        <h3 className="text-sm font-semibold leading-snug line-clamp-2 mb-1.5 min-h-[2.5rem]">{product.name}</h3>
        {product.origin_country && (
          <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mb-2">Origine : {product.origin_country}</p>
        )}
        {product.avg_rating > 0 && (
          <RatingBadge average={product.avg_rating} count={product.reviews_count} className="mb-2" />
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="font-display font-bold text-cayor-night dark:text-cayor-sand">{formatPrice(product.price)}</p>
            {hasDiscount && (
              <p className="text-xs text-cayor-charcoal/40 dark:text-cayor-sand/40 line-through">
                {formatPrice(product.compare_price)}
              </p>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label="Ajouter au panier"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-cayor-blue text-white hover:bg-cayor-night
                       transition-colors disabled:opacity-40 disabled:pointer-events-none shrink-0"
          >
            <ShoppingCart size={15} />
          </button>
        </div>
      </div>
    </Link>
  );
}
