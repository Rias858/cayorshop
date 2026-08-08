import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";

const emptyForm = { name: "", description: "" };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  function load() {
    setLoading(true);
    adminApi.get("/categories").then((res) => setCategories(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(cat) {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description || "" });
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await adminApi.put(`/categories/${editing.id}`, form);
      } else {
        await adminApi.post("/categories", form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    try {
      await adminApi.delete(`/categories/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setDeleteTarget(null);
      alert(err.response?.data?.message || "Suppression impossible.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">{categories.length} catégorie(s)</p>
        <button onClick={openCreate} className="btn-primary text-sm !py-2"><Plus size={16} /> Ajouter une catégorie</button>
      </div>

      {loading ? (
        <Loader label="Chargement..." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.id} className="card overflow-hidden">
              <img src={c.image} alt={c.name} className="h-28 w-full object-cover" />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{c.name}</h3>
                    <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{c.product_count} produit(s)</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openEdit(c)} className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 text-cayor-blue dark:text-cayor-gold"><Pencil size={14} /></button>
                    <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded-md hover:bg-cayor-coral/10 text-cayor-coral"><Trash2 size={14} /></button>
                  </div>
                </div>
                {c.description && <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mt-2 line-clamp-2">{c.description}</p>}
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="card p-14 text-center col-span-full">
              <FolderTree size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
              <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucune catégorie pour le moment.</p>
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSubmit} className="card p-6 w-full max-w-md">
            <h3 className="font-semibold mb-4">{editing ? "Modifier la catégorie" : "Nouvelle catégorie"}</h3>
            <div className="space-y-4">
              <div>
                <label className="label-field">Nom</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-field">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field resize-none" />
              </div>
            </div>
            {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-2.5 mt-3">{error}</p>}
            <div className="flex gap-3 mt-5">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Enregistrement..." : "Enregistrer"}</button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="card p-6 w-full max-w-sm">
            <h3 className="font-semibold mb-2">Supprimer « {deleteTarget.name} » ?</h3>
            <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65 mb-5">
              Cette action est irréversible. Les produits associés doivent d'abord être déplacés ou supprimés.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-outline flex-1">Annuler</button>
              <button onClick={confirmDelete} className="btn-danger flex-1">Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
