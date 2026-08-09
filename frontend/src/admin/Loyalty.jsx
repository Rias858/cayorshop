import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Gift, Crown, Ticket } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatDateTime } from "../utils/format";

const emptyForm = { name: "", description: "", points_cost: "", type: "reduction", value: "", active: true };

export default function LoyaltyAdmin() {
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("rewards");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([
      adminApi.get("/loyalty/admin/rewards"),
      adminApi.get("/loyalty/admin/redemptions"),
      adminApi.get("/loyalty/admin/top-customers"),
    ]).then(([r, red, top]) => {
      setRewards(r.data);
      setRedemptions(red.data);
      setTopCustomers(top.data);
    }).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(r) {
    setEditing(r);
    setForm({ name: r.name, description: r.description || "", points_cost: r.points_cost, type: r.type, value: r.value || "", active: !!r.active });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) await adminApi.put(`/loyalty/admin/rewards/${editing.id}`, form);
      else await adminApi.post("/loyalty/admin/rewards", form);
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!confirm("Supprimer cette récompense du catalogue ?")) return;
    await adminApi.delete(`/loyalty/admin/rewards/${id}`);
    load();
  }

  if (loading) return <Loader label="Chargement du programme de fidélité..." />;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5">
        {[{ v: "rewards", l: "Récompenses" }, { v: "redemptions", l: "Échanges" }, { v: "top", l: "Meilleurs clients" }].map((t) => (
          <button
            key={t.v}
            onClick={() => setTab(t.v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === t.v ? "bg-cayor-blue text-white" : "bg-black/5 dark:bg-white/10 text-cayor-charcoal/70 dark:text-cayor-sand/70"
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "rewards" && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={openCreate} className="btn-primary text-sm !py-2"><Plus size={16} /> Nouvelle récompense</button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((r) => (
              <div key={r.id} className="card p-5">
                <div className="flex items-start justify-between mb-2">
                  <Gift size={20} className="text-cayor-gold" />
                  <span className={`badge text-xs ${r.active ? "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300" : "bg-black/10 dark:bg-white/10"}`}>
                    {r.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="font-semibold text-sm mb-1">{r.name}</p>
                <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-3">{r.description}</p>
                <p className="font-display font-bold text-cayor-blue dark:text-cayor-gold mb-3">{r.points_cost} points</p>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(r)} className="btn-outline flex-1 !py-1.5 text-xs"><Pencil size={13} /> Modifier</button>
                  <button onClick={() => remove(r.id)} className="p-1.5 rounded-md hover:bg-cayor-coral/10 text-cayor-coral"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "redemptions" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 border-b border-black/5 dark:border-white/10">
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Récompense</th>
                <th className="px-4 py-3 font-medium">Points</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.map((r) => (
                <tr key={r.id} className="border-b border-black/5 dark:border-white/5 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{r.code}</td>
                  <td className="px-4 py-3">{r.customer_name}</td>
                  <td className="px-4 py-3">{r.reward_name}</td>
                  <td className="px-4 py-3">{r.points_spent}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${r.status === "active" ? "bg-cayor-goldSoft dark:bg-cayor-gold/15 text-cayor-goldDark dark:text-cayor-gold" : "bg-black/10 dark:bg-white/10"}`}>
                      <Ticket size={11} /> {r.status === "active" ? "Non utilisé" : r.status === "utilise" ? "Utilisé" : "Expiré"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{formatDateTime(r.created_at)}</td>
                </tr>
              ))}
              {redemptions.length === 0 && (
                <tr><td colSpan={6} className="text-center py-10 text-cayor-charcoal/50 dark:text-cayor-sand/50">Aucun échange pour le moment.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "top" && (
        <div className="card divide-y divide-black/5 dark:divide-white/5">
          {topCustomers.map((c, i) => (
            <div key={c.id} className="p-4 flex items-center gap-3">
              <span className="w-6 text-sm font-bold text-cayor-charcoal/40 dark:text-cayor-sand/40">#{i + 1}</span>
              {i === 0 && <Crown size={16} className="text-cayor-gold" />}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{c.name}</p>
                <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{c.tier}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display font-bold text-sm">{c.loyalty_lifetime_points} pts</p>
                <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">{c.loyalty_points} disponibles</p>
              </div>
            </div>
          ))}
          {topCustomers.length === 0 && <p className="text-center py-10 text-sm text-cayor-charcoal/50 dark:text-cayor-sand/50">Aucun client pour le moment.</p>}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSubmit} className="card p-6 w-full max-w-md">
            <h3 className="font-semibold mb-4">{editing ? "Modifier la récompense" : "Nouvelle récompense"}</h3>
            <div className="space-y-3">
              <div>
                <label className="label-field">Nom</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-field">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input-field resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-field">Coût en points</label>
                  <input required type="number" min="1" value={form.points_cost} onChange={(e) => setForm({ ...form, points_cost: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label-field">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field">
                    <option value="reduction">Réduction (FCFA)</option>
                    <option value="livraison_gratuite">Livraison gratuite</option>
                    <option value="cadeau">Cadeau</option>
                  </select>
                </div>
              </div>
              {form.type === "reduction" && (
                <div>
                  <label className="label-field">Montant de la réduction (FCFA)</label>
                  <input type="number" min="0" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="input-field" />
                </div>
              )}
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="rounded accent-cayor-blue" />
                Récompense active (visible dans le catalogue)
              </label>
            </div>
            <div className="flex gap-3 mt-5">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline flex-1">Annuler</button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? "Enregistrement..." : "Enregistrer"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
