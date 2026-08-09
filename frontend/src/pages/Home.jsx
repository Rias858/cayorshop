import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Truck, ShieldCheck, Wallet, Headphones, ArrowRight } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import Loader from "../components/Loader";
import WaxStrip from "../components/WaxStrip";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [catRes, featRes, recentRes] = await Promise.all([
          api.get("/categories"),
          api.get("/products", { params: { featured: 1, limit: 8 } }),
          api.get("/products", { params: { limit: 8, sort: "recent" } }),
        ]);
        setCategories(catRes.data);
        setFeatured(featRes.data.items);
        setRecent(recentRes.data.items);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const trustPoints = [
    { icon: Truck, title: "Livraison à Thiès", desc: "1 000 FCFA seulement, dès aujourd'hui" },
    { icon: Wallet, title: "Paiement flexible", desc: "Wave, Orange Money ou à la livraison" },
    { icon: ShieldCheck, title: "Produits vérifiés", desc: "Sélection rigoureuse de nos fournisseurs" },
    { icon: Headphones, title: "Service client", desc: "Une équipe à votre écoute à Thiès" },
  ];

  return (
    <div>
      <Helmet>
        <title>CayorShop — Produits importés livrés à Thiès, Sénégal</title>
        <meta name="description" content="Téléphonie, mode, beauté, maison : découvrez des produits importés sélectionnés avec soin, livrés rapidement à Thiès. Paiement Wave et Orange Money." />
        <link rel="canonical" href="https://cayorshop.sn/" />
      </Helmet>
      {/* Hero */}
      <section className="relative overflow-hidden bg-cayor-night text-cayor-sand">
        <div className="absolute inset-0 wax-pattern-bg" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cayor-gold/10 blur-3xl" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-cayor-blue/30 blur-3xl" />

        <div className="container-shop relative py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-fadeInUp">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium tracking-wide mb-5">
              📍 Fièrement basé à Thiès, Sénégal
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.1] mb-5">
              L'import du monde,<br /> <span className="text-cayor-gold">livré à votre porte</span>
            </h1>
            <p className="text-cayor-sand/75 text-base sm:text-lg leading-relaxed max-w-md mb-8">
              Téléphonie, mode, beauté et maison : CayorShop sélectionne pour vous le meilleur des produits
              importés, à des prix justes, livrés partout à Thiès et dans la région.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/boutique" className="btn-accent">
                Découvrir la boutique <ArrowRight size={16} />
              </Link>
              <Link to="/a-propos" className="btn-outline !border-white/25 !text-white hover:!bg-white/10">
                Notre histoire
              </Link>
            </div>
          </div>

          <div className="relative hidden md:grid grid-cols-2 gap-4">
            {featured.slice(0, 4).map((p, i) => (
              <Link
                key={p.id}
                to={`/produit/${p.slug}`}
                className={`rounded-xl2 overflow-hidden bg-white/5 border border-white/10 hover:border-cayor-gold/50 transition-all ${
                  i % 2 === 1 ? "translate-y-6" : ""
                }`}
              >
                <img src={p.image} alt={p.name} className="aspect-square w-full object-cover" />
              </Link>
            ))}
          </div>
        </div>
        <WaxStrip />
      </section>

      {/* Points de confiance */}
      <section className="container-shop -mt-1 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {trustPoints.map((t) => (
            <div key={t.title} className="card p-4 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-gold">
                <t.icon size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">{t.title}</p>
                <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mt-0.5">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {loading ? (
        <Loader label="Chargement de la boutique..." />
      ) : (
        <>
          {/* Catégories */}
          <section className="container-shop py-10">
            <div className="flex items-end justify-between mb-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-cayor-blue dark:text-cayor-gold">Explorer</span>
                <h2 className="text-2xl font-bold mt-1">Nos univers de produits</h2>
              </div>
              <Link to="/boutique" className="text-sm font-semibold text-cayor-blue dark:text-cayor-gold hover:underline hidden sm:inline">
                Tout voir →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((c) => (
                <CategoryCard key={c.id} category={c} />
              ))}
            </div>
          </section>

          {/* Produits vedettes */}
          {featured.length > 0 && (
            <section className="container-shop py-10">
              <div className="flex items-end justify-between mb-6">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-widest text-cayor-blue dark:text-cayor-gold">Sélection</span>
                  <h2 className="text-2xl font-bold mt-1">Nos coups de cœur</h2>
                </div>
                <Link to="/boutique?featured=1" className="text-sm font-semibold text-cayor-blue dark:text-cayor-gold hover:underline hidden sm:inline">
                  Tout voir →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {featured.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}

          {/* Nouveautés */}
          <section className="container-shop py-10">
            <div className="flex items-end justify-between mb-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-cayor-blue dark:text-cayor-gold">Fraîchement arrivé</span>
                <h2 className="text-2xl font-bold mt-1">Dernières nouveautés</h2>
              </div>
              <Link to="/boutique" className="text-sm font-semibold text-cayor-blue dark:text-cayor-gold hover:underline hidden sm:inline">
                Tout voir →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {recent.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>

          {/* Bandeau CTA */}
          <section className="container-shop py-12">
            <div className="relative overflow-hidden rounded-xl2 bg-cayor-blue text-white p-8 sm:p-12 text-center">
              <div className="absolute inset-0 wax-pattern-bg" />
              <h2 className="relative font-display text-2xl sm:text-3xl font-bold mb-3">
                Livraison gratuite dès 50 000 FCFA d'achat
              </h2>
              <p className="relative text-white/80 max-w-lg mx-auto mb-6">
                Profitez de nos prix compétitifs sur une large gamme de produits importés, avec une livraison
                rapide partout à Thiès.
              </p>
              <Link to="/boutique" className="relative btn-accent">
                Commencer mes achats <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
