import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader2, ImagePlus, Save } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";

const emptyForm = {
  name: "", description: "", price: "", compare_price: "", stock: "0", sku: "",
  category_id: "", origin_country: "", featured: false, status: "active",
};

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    adminApi.get("/products/admin/all").then((res) => {
      const product = res.data.find((p) => String(p.id) === id);
      if (product) {
        setForm({
          name: product.name,
          description: product.description || "",
          price: product.price,
          compare_price: product.compare_price || "",
          stock: product.stock,
          sku: product.sku || "",
          category_id: product.category_id || "",
          origin_country: product.origin_country || "",
          featured: !!product.featured,
          status: product.status,
        });
        setPreview(product.image);
      }
      setLoading(false);
    });
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append("image", imageFile);

      if (isEdit) {
        await adminApi.put(`/products/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
      } else {
        await adminApi.post("/products", fd, { headers: { "Content-Type": "multipart/form-data" } });
      }
      navigate("/admin/produits");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader label="Chargement du produit..." />;

  return (
    <div className="max-w-3xl">
      <Link to="/admin/produits" className="inline-flex items-center gap-1.5 text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 hover:text-cayor-blue dark:hover:text-cayor-gold mb-4">
        <ArrowLeft size={15} /> Retour aux produits
      </Link>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <h2 className="font-semibold text-lg">{isEdit ? "Modifier le produit" : "Nouveau produit"}</h2>

        <div>
          <label className="label-field">Image du produit</label>
          <div className="flex items-center gap-4">
            <div className="h-24 w-24 rounded-lg bg-cayor-blueSoft dark:bg-cayor-surfaceDark overflow-hidden shrink-0 flex items-center justify-center">
              {preview ? <img src={preview} alt="Aperçu" className="h-full w-full object-cover" /> : <ImagePlus size={22} className="text-cayor-charcoal/30" />}
            </div>
            <label className="btn-outline text-sm cursor-pointer">
              Choisir une image
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <label className="label-field">Nom du produit</label>
          <input required name="name" value={form.name} onChange={handleChange} className="input-field" />
        </div>

        <div>
          <label className="label-field">Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input-field resize-none" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label-field">Prix de vente (FCFA)</label>
            <input required type="number" min="0" name="price" value={form.price} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">Prix barré (optionnel)</label>
            <input type="number" min="0" name="compare_price" value={form.compare_price} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">Stock disponible</label>
            <input required type="number" min="0" name="stock" value={form.stock} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">SKU / Référence</label>
            <input name="sku" value={form.sku} onChange={handleChange} className="input-field" placeholder="Générée automatiquement si vide" />
          </div>
          <div>
            <label className="label-field">Catégorie</label>
            <select name="category_id" value={form.category_id} onChange={handleChange} className="input-field">
              <option value="">Aucune catégorie</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label-field">Pays d'origine</label>
            <input name="origin_country" value={form.origin_country} onChange={handleChange} className="input-field" placeholder="Ex : Chine, Turquie..." />
          </div>
          <div>
            <label className="label-field">Statut</label>
            <select name="status" value={form.status} onChange={handleChange} className="input-field">
              <option value="active">Actif (visible en boutique)</option>
              <option value="inactive">Inactif (masqué)</option>
            </select>
          </div>
          <div className="flex items-center">
            <label className="flex items-center gap-2 text-sm cursor-pointer mt-5">
              <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} className="rounded accent-cayor-blue" />
              Mettre en avant (coup de cœur)
            </label>
          </div>
        </div>

        {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-3">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {isEdit ? "Enregistrer" : "Créer le produit"}
          </button>
          <Link to="/admin/produits" className="btn-outline">Annuler</Link>
        </div>
      </form>
    </div>
  );
}
