import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { SlidersHorizontal, X, ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get("search") || "";
  const categorySlug = searchParams.get("categorie") || "";
  const sort = searchParams.get("tri") || "recent";
  const featured = searchParams.get("featured") || "";
  const minPrice = searchParams.get("min") || "";
  const maxPrice = searchParams.get("max") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/products", {
        params: {
          search: search || undefined,
          category: categorySlug || undefined,
          sort,
          featured: featured || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          page,
          limit: 12,
        },
      });
      setProducts(data.items);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, categorySlug, sort, featured, minPrice, maxPrice, page]);

  useEffect(() => {
    loadProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [loadProducts]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next);
  }

  function resetFilters() {
    setSearchParams({});
  }

  const activeFiltersCount = [categorySlug, featured, minPrice, maxPrice].filter(Boolean).length;

  return (
    <div className="container-shop py-8">
      <Helmet>
        <title>{search ? `Résultats pour "${search}"` : "Boutique"} — CayorShop</title>
        <meta name="description" content="Parcourez le catalogue CayorShop : téléphonie, mode, beauté, maison et plus, livrés à Thiès." />
      </Helmet>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold font-display">
          {search ? `Résultats pour « ${search} »` : "Notre boutique"}
        </h1>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mt-1">
          {pagination.total} produit{pagination.total !== 1 ? "s" : ""} disponible{pagination.total !== 1 ? "s" : ""}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filtres (desktop) */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-6">
          <FilterPanel
            categories={categories}
            categorySlug={categorySlug}
            featured={featured}
            minPrice={minPrice}
            maxPrice={maxPrice}
            updateParam={updateParam}
            resetFilters={resetFilters}
          />
        </aside>

        <div className="flex-1">
          {/* Barre d'outils */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <button
              onClick={() => setFiltersOpen(true)}
              className="lg:hidden btn-outline !py-2 !px-3.5 text-sm"
            >
              <SlidersHorizontal size={15} /> Filtres {activeFiltersCount > 0 && `(${activeFiltersCount})`}
            </button>
            <select
              value={sort}
              onChange={(e) => updateParam("tri", e.target.value)}
              className="input-field !w-auto ml-auto text-sm py-2"
            >
              <option value="recent">Plus récents</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
              <option value="name_asc">Nom (A-Z)</option>
            </select>
          </div>

          {loading ? (
            <Loader label="Recherche des produits..." />
          ) : products.length === 0 ? (
            <div className="card flex flex-col items-center justify-center py-16 px-6 text-center">
              <PackageSearch size={40} className="text-cayor-charcoal/30 dark:text-cayor-sand/30 mb-3" />
              <h3 className="font-semibold text-lg mb-1">Aucun produit trouvé</h3>
              <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 max-w-sm">
                Essayez d'ajuster vos filtres ou votre recherche pour découvrir d'autres articles.
              </p>
              <button onClick={resetFilters} className="btn-primary mt-4">Réinitialiser les filtres</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    disabled={page <= 1}
                    onClick={() => updateParam("page", String(page - 1))}
                    className="btn-outline !p-2 disabled:opacity-30"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-sm font-medium px-2">
                    Page {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam("page", String(page + 1))}
                    className="btn-outline !p-2 disabled:opacity-30"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Filtres (mobile, panneau plein écran) */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setFiltersOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white dark:bg-cayor-ink p-5 overflow-y-auto animate-fadeInUp">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-lg">Filtres</h3>
              <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
            </div>
            <FilterPanel
              categories={categories}
              categorySlug={categorySlug}
              featured={featured}
              minPrice={minPrice}
              maxPrice={maxPrice}
              updateParam={updateParam}
              resetFilters={resetFilters}
            />
            <button onClick={() => setFiltersOpen(false)} className="btn-primary w-full mt-6">
              Voir les résultats
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterPanel({ categories, categorySlug, featured, minPrice, maxPrice, updateParam, resetFilters }) {
  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-semibold text-sm mb-3">Catégories</h4>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam("categorie", "")}
            className={`block w-full text-left text-sm px-2.5 py-1.5 rounded-md transition-colors ${
              !categorySlug ? "bg-cayor-blue text-white" : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            Toutes les catégories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParam("categorie", c.slug)}
              className={`flex items-center justify-between w-full text-left text-sm px-2.5 py-1.5 rounded-md transition-colors ${
                categorySlug === c.slug ? "bg-cayor-blue text-white" : "hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              <span>{c.name}</span>
              <span className="opacity-60 text-xs">{c.product_count}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-sm mb-3">Prix (FCFA)</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={minPrice}
            onBlur={(e) => updateParam("min", e.target.value)}
            className="input-field !py-1.5 text-sm"
          />
          <span className="text-cayor-charcoal/40">—</span>
          <input
            type="number"
            placeholder="Max"
            defaultValue={maxPrice}
            onBlur={(e) => updateParam("max", e.target.value)}
            className="input-field !py-1.5 text-sm"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input
          type="checkbox"
          checked={featured === "1"}
          onChange={(e) => updateParam("featured", e.target.checked ? "1" : "")}
          className="rounded accent-cayor-blue"
        />
        Coups de cœur uniquement
      </label>

      <button onClick={resetFilters} className="text-sm font-semibold text-cayor-coral hover:underline">
        Réinitialiser les filtres
      </button>
    </div>
  );
}
