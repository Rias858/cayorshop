import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Truck, ShieldCheck, ChevronRight, Zap } from "lucide-react";
import { Helmet } from "react-helmet-async";
import api from "../api/axios";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";
import ProductReviews from "../components/ProductReviews";
import RatingBadge from "../components/RatingBadge";
import { formatPrice } from "../utils/format";
import { useCart } from "../context/CartContext";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setAdded(false);
    setQuantity(1);
    api
      .get(`/products/${slug}`)
      .then((res) => setProduct(res.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  if (loading) return <Loader label="Chargement du produit..." />;

  if (!product) {
    return (
      <div className="container-shop py-20 text-center">
        <h2 className="text-xl font-semibold mb-2">Produit introuvable</h2>
        <Link to="/boutique" className="text-cayor-blue dark:text-cayor-gold hover:underline">Retour à la boutique</Link>
      </div>
    );
  }

  const hasDiscount = product.compare_price && product.compare_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;
  const outOfStock = product.stock <= 0;
  const totalForQuantity = product.price * quantity;

  function handleAddToCart() {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function handleBuyNow() {
    addToCart(product, quantity);
    navigate("/panier");
  }

  return (
    <div className="container-shop py-8">
      <Helmet>
        <title>{product.name} — CayorShop</title>
        <meta name="description" content={(product.description || "").slice(0, 155)} />
        <link rel="canonical" href={`https://cayorshop.sn/produit/${product.slug}`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org/",
            "@type": "Product",
            name: product.name,
            image: product.image ? [product.image] : undefined,
            description: product.description,
            sku: product.sku,
            offers: {
              "@type": "Offer",
              priceCurrency: "XOF",
              price: product.price,
              availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            },
            ...(product.avg_rating
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: product.avg_rating,
                    reviewCount: product.reviews_count,
                  },
                }
              : {}),
          })}
        </script>
      </Helmet>

      {/* Fil d'Ariane */}
      <nav className="flex items-center gap-1.5 text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-6 flex-wrap">
        <Link to="/" className="hover:text-cayor-blue dark:hover:text-cayor-gold">Accueil</Link>
        <ChevronRight size={12} />
        <Link to="/boutique" className="hover:text-cayor-blue dark:hover:text-cayor-gold">Boutique</Link>
        {product.category_slug && (
          <>
            <ChevronRight size={12} />
            <Link to={`/boutique?categorie=${product.category_slug}`} className="hover:text-cayor-blue dark:hover:text-cayor-gold">
              {product.category_name}
            </Link>
          </>
        )}
        <ChevronRight size={12} />
        <span className="text-cayor-charcoal dark:text-cayor-sand font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="relative rounded-xl2 overflow-hidden bg-cayor-blueSoft dark:bg-cayor-surfaceDark aspect-square">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          {hasDiscount && (
            <span className="badge absolute top-3 left-3 bg-cayor-coral text-white text-sm">-{discountPct}%</span>
          )}
        </div>

        {/* Détails */}
        <div>
          {product.category_name && (
            <Link
              to={`/boutique?categorie=${product.category_slug}`}
              className="text-xs font-semibold uppercase tracking-wide text-cayor-blue dark:text-cayor-gold hover:underline"
            >
              {product.category_name}
            </Link>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-2 mb-2">{product.name}</h1>

          {product.avg_rating > 0 && <RatingBadge average={product.avg_rating} count={product.reviews_count} size={14} className="mb-3 text-sm" />}

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-2xl font-display font-bold text-cayor-night dark:text-cayor-sand">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-base text-cayor-charcoal/40 dark:text-cayor-sand/40 line-through">
                {formatPrice(product.compare_price)}
              </span>
            )}
            <span className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">/ unité</span>
          </div>

          <p className="text-sm leading-relaxed text-cayor-charcoal/75 dark:text-cayor-sand/75 mb-5">
            {product.description}
          </p>

          <dl className="grid grid-cols-2 gap-3 text-sm mb-6">
            {product.origin_country && (
              <div className="card p-3">
                <dt className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Origine</dt>
                <dd className="font-semibold">{product.origin_country}</dd>
              </div>
            )}
            <div className="card p-3">
              <dt className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Disponibilité</dt>
              <dd className={`font-semibold ${outOfStock ? "text-cayor-coral" : "text-emerald-600 dark:text-emerald-400"}`}>
                {outOfStock ? "Rupture de stock" : `${product.stock} en stock`}
              </dd>
            </div>
            {product.sku && (
              <div className="card p-3">
                <dt className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Référence</dt>
                <dd className="font-semibold">{product.sku}</dd>
              </div>
            )}
          </dl>

          {!outOfStock && (
            <div className="flex flex-wrap items-center gap-4 mb-5 bg-cayor-blueSoft dark:bg-cayor-surfaceDark rounded-lg p-3.5">
              <div className="flex items-center border border-black/10 dark:border-cayor-borderDark rounded-md bg-white dark:bg-cayor-ink">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Diminuer la quantité"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="p-2.5 hover:bg-black/5 dark:hover:bg-white/10"
                  aria-label="Augmenter la quantité"
                >
                  <Plus size={14} />
                </button>
              </div>
              <div>
                <p className="text-[11px] text-cayor-charcoal/50 dark:text-cayor-sand/50 leading-none mb-1">Total pour {quantity} article{quantity > 1 ? "s" : ""}</p>
                <p className="font-display font-bold text-lg text-cayor-night dark:text-cayor-sand leading-none">{formatPrice(totalForQuantity)}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleAddToCart} disabled={outOfStock} className="btn-primary flex-1">
              <ShoppingCart size={16} /> {added ? "Ajouté ✓" : "Ajouter au panier"}
            </button>
            <button onClick={handleBuyNow} disabled={outOfStock} className="btn-accent flex-1">
              <Zap size={16} /> Acheter maintenant
            </button>
          </div>

          <div className="flex flex-col gap-2.5 mt-6 pt-6 border-t border-black/10 dark:border-cayor-borderDark text-sm">
            <p className="flex items-center gap-2 text-cayor-charcoal/70 dark:text-cayor-sand/70">
              <Truck size={16} className="text-cayor-blue dark:text-cayor-gold" /> Livraison à Thiès dès 1 000 FCFA
            </p>
            <p className="flex items-center gap-2 text-cayor-charcoal/70 dark:text-cayor-sand/70">
              <ShieldCheck size={16} className="text-cayor-blue dark:text-cayor-gold" /> Produit vérifié par CayorShop
            </p>
          </div>
        </div>
      </div>

      <ProductReviews productId={product.id} />

      {/* Produits similaires */}
      {product.related?.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold mb-5">Vous pourriez aussi aimer</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {product.related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
