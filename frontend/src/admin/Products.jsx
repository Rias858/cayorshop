import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Pencil, Trash2, PackageX } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice } from "../utils/format";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function load() {
    setLoading(true);
    adminApi.get("/products/admin/all").then((res) => setProducts(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const filtered = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku || "").toLowerCase().includes(search.toLowerCase())
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.delete(`/products/${deleteTarget.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="relative w-full sm:w-72">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un produit ou SKU..." className="input-field pl-9 text-sm" />
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-cayor-charcoal/40 dark:text-cayor-sand/40" />
        </div>
        <Link to="/admin/produits/nouveau" className="btn-primary text-sm !py-2"><Plus size={16} /> Ajouter un produit</Link>
      </div>

      {loading ? (
        <Loader label="Chargement des produits..." />
      ) : filtered.length === 0 ? (
        <div className="card p-14 text-center">
          <PackageX size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucun produit trouvé.</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 border-b border-black/5 dark:border-white/10">
                <th className="px-4 py-3 font-medium">Produit</th>
                <th className="px-4 py-3 font-medium">Catégorie</th>
                <th className="px-4 py-3 font-medium">Prix</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-black/5 dark:border-white/5 last:border-0 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="h-11 w-11 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium truncate max-w-[220px]">{p.name}</p>
                        <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-cayor-charcoal/70 dark:text-cayor-sand/70">{p.category_name || "—"}</td>
                  <td className="px-4 py-3 font-medium">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3">
                    <span className={p.stock <= 5 ? "text-cayor-coral font-semibold" : ""}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${p.status === "active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300" : "bg-black/10 dark:bg-white/10 text-cayor-charcoal/60 dark:text-cayor-sand/60"}`}>
                      {p.status === "active" ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link to={`/admin/produits/${p.id}`} className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-cayor-blue dark:text-cayor-gold" title="Modifier">
                        <Pencil size={15} />
                      </Link>
                      <button onClick={() => setDeleteTarget(p)} className="p-1.5 rounded-md hover:bg-cayor-coral/10 text-cayor-coral" title="Supprimer">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card p-6 w-full max-w-sm">
            <h3 className="font-semibold mb-2">Supprimer ce produit ?</h3>
            <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65 mb-5">
              « {deleteTarget.name} » sera définitivement supprimé. Cette action est irréversible.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-outline flex-1">Annuler</button>
              <button onClick={confirmDelete} disabled={deleting} className="btn-danger flex-1">
                {deleting ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
