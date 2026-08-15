import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Bike, MapPin, Clock, Medal, Trophy } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { googleMapsLink, formatDateTime } from "../utils/format";

const emptyForm = { name: "", phone: "", whatsapp: "", vehicle: "moto", password: "", status: "actif" };

export default function Deliverers() {
  const [tab, setTab] = useState("team");
  const [deliverers, setDeliverers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  function load() {
    setLoading(true);
    adminApi.get("/deliverers").then((res) => setDeliverers(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(d) {
    setEditing(d);
    setForm({ name: d.name, phone: d.phone, whatsapp: d.whatsapp || "", vehicle: d.vehicle, password: "", status: d.status });
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        await adminApi.put(`/deliverers/${editing.id}`, payload);
      } else {
        await adminApi.post("/deliverers", form);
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
      await adminApi.delete(`/deliverers/${deleteTarget.id}`);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setDeleteTarget(null);
      alert(err.response?.data?.message || "Suppression impossible.");
    }
  }

  if (loading) return <Loader label="Chargement de l'équipe..." />;

  return (
    <div>
      <div className="flex gap-2 mb-5">
        {[{ v: "team", l: "Équipe" }, { v: "ranking", l: "Classement" }].map((t) => (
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

      {tab === "ranking" ? (
        <Leaderboard deliverers={deliverers} />
      ) : (
      <>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">{deliverers.length} livreur(s)</p>
        <button onClick={openCreate} className="btn-primary text-sm !py-2"><Plus size={16} /> Ajouter un livreur</button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {deliverers.map((d) => (
          <div key={d.id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-gold">
                  <Bike size={19} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{d.name}</p>
                  <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{d.phone}</p>
                </div>
              </div>
              <span className={`badge text-xs ${d.status === "actif" ? "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300" : "bg-black/10 dark:bg-white/10"}`}>
                {d.status === "actif" ? "Actif" : "Inactif"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center mb-3">
              <div className="bg-black/5 dark:bg-white/5 rounded-md py-2">
                <p className="font-display font-bold">{d.active_deliveries}</p>
                <p className="text-[10px] text-cayor-charcoal/55 dark:text-cayor-sand/55">en cours</p>
              </div>
              <div className="bg-black/5 dark:bg-white/5 rounded-md py-2">
                <p className="font-display font-bold">{d.completed_deliveries}</p>
                <p className="text-[10px] text-cayor-charcoal/55 dark:text-cayor-sand/55">livrées</p>
              </div>
            </div>

            {d.last_lat && d.last_lng ? (
              <a href={googleMapsLink(d.last_lat, d.last_lng)} target="_blank" rel="noreferrer" className="text-xs flex items-center gap-1.5 text-cayor-blue dark:text-cayor-gold hover:underline mb-3">
                <MapPin size={12} /> Dernière position ({formatDateTime(d.last_location_at)})
              </a>
            ) : (
              <p className="text-xs flex items-center gap-1.5 text-cayor-charcoal/45 dark:text-cayor-sand/45 mb-3">
                <Clock size={12} /> Position non partagée
              </p>
            )}

            <div className="flex gap-2">
              <button onClick={() => openEdit(d)} className="btn-outline flex-1 !py-1.5 text-xs"><Pencil size={13} /> Modifier</button>
              <button onClick={() => setDeleteTarget(d)} className="p-1.5 rounded-md hover:bg-cayor-coral/10 text-cayor-coral"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
        {deliverers.length === 0 && (
          <div className="card p-14 text-center col-span-full">
            <Bike size={36} className="mx-auto text-cayor-charcoal/25 dark:text-cayor-sand/25 mb-3" />
            <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Aucun livreur enregistré.</p>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleSubmit} className="card p-6 w-full max-w-md">
            <h3 className="font-semibold mb-4">{editing ? "Modifier le livreur" : "Nouveau livreur"}</h3>
            <div className="space-y-3">
              <div>
                <label className="label-field">Nom complet</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-field">Téléphone</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label-field">WhatsApp (optionnel)</label>
                  <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-field">Véhicule</label>
                  <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="input-field">
                    <option value="moto">Moto</option>
                    <option value="velo">Vélo</option>
                    <option value="voiture">Voiture</option>
                  </select>
                </div>
                <div>
                  <label className="label-field">Statut</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    <option value="actif">Actif</option>
                    <option value="inactif">Inactif</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label-field">{editing ? "Nouveau mot de passe (laisser vide pour ne pas changer)" : "Mot de passe"}</label>
                <input type="password" required={!editing} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" />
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
            <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65 mb-5">Cette action est irréversible.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-outline flex-1">Annuler</button>
              <button onClick={confirmDelete} className="btn-danger flex-1">Supprimer</button>
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}

function Leaderboard() {
  const [period, setPeriod] = useState("week");
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    adminApi.get("/deliverers/admin/leaderboard", { params: { period } })
      .then((res) => setRanking(res.data.ranking))
      .finally(() => setLoading(false));
  }, [period]);

  const medalColor = (i) => (i === 0 ? "#E8A33D" : i === 1 ? "#9CA3AF" : i === 2 ? "#B8462A" : null);

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {[{ v: "week", l: "Cette semaine" }, { v: "month", l: "Ce mois" }, { v: "all", l: "Depuis toujours" }].map((p) => (
          <button
            key={p.v}
            onClick={() => setPeriod(p.v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${period === p.v ? "bg-cayor-blue text-white" : "bg-black/5 dark:bg-white/10 text-cayor-charcoal/70 dark:text-cayor-sand/70"}`}
          >
            {p.l}
          </button>
        ))}
      </div>
      {loading ? (
        <Loader label="Chargement du classement..." />
      ) : (
        <div className="card divide-y divide-black/5 dark:divide-white/5 max-w-lg">
          {ranking.map((r, i) => (
            <div key={r.id} className="p-4 flex items-center gap-3">
              {medalColor(i) ? <Medal size={20} style={{ color: medalColor(i) }} /> : <span className="w-5 text-center text-sm font-bold text-cayor-charcoal/40 dark:text-cayor-sand/40">{i + 1}</span>}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{r.name}</p>
                <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{r.phone} · {r.vehicle}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display font-bold text-lg">{r.deliveries_count}</p>
                <p className="text-[10px] text-cayor-charcoal/50 dark:text-cayor-sand/50">livraisons</p>
              </div>
            </div>
          ))}
          {ranking.length === 0 && <p className="text-center py-10 text-sm text-cayor-charcoal/50 dark:text-cayor-sand/50">Aucune donnée pour cette période.</p>}
        </div>
      )}
      <p className="text-xs text-cayor-charcoal/45 dark:text-cayor-sand/45 mt-3 flex items-center gap-1.5">
        <Trophy size={13} /> Ce classement est également visible par les livreurs eux-mêmes, pour encourager la performance.
      </p>
    </div>
  );
}
