import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { User, Save, Loader2, Package, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Account() {
  const { customer, updateCustomerLocal, logoutCustomer } = useAuth();
  const [loyalty, setLoyalty] = useState(null);
  const [form, setForm] = useState({
    name: customer?.name || "",
    phone: customer?.phone || "",
    address: customer?.address || "",
    commune: customer?.commune || "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get("/loyalty/me").then((res) => setLoyalty(res.data)).catch(() => {});
  }, []);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const { data } = await api.put("/auth/me", form);
      updateCustomerLocal(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container-shop py-10 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-gold">
          <User size={22} />
        </div>
        <div>
          <h1 className="text-xl font-bold font-display">{customer?.name}</h1>
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">{customer?.email}</p>
        </div>
      </div>

      {loyalty && (
        <Link to="/fidelite" className="card p-4 mb-6 flex items-center gap-3 hover:shadow-cardHover transition-shadow">
          <div className="flex h-10 w-10 items-center justify-center rounded-full shrink-0" style={{ backgroundColor: `${loyalty.tier.color}22`, color: loyalty.tier.color }}>
            <Sparkles size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">Palier {loyalty.tier.name} · {loyalty.loyalty_points} points</p>
            <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">Voir le programme Teranga Rewards →</p>
          </div>
        </Link>
      )}

      <div className="flex gap-3 mb-6">
        <Link to="/mes-commandes" className="btn-outline text-sm !py-2"><Package size={15} /> Mes commandes</Link>
        <button onClick={logoutCustomer} className="btn-outline text-sm !py-2 !text-cayor-coral"><LogOut size={15} /> Déconnexion</button>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-4">Mes informations</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Nom complet</label>
            <input name="name" value={form.name} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">Téléphone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">Adresse</label>
            <input name="address" value={form.address} onChange={handleChange} className="input-field" />
          </div>
          <div>
            <label className="label-field">Commune</label>
            <input name="commune" value={form.commune} onChange={handleChange} className="input-field" />
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saved ? "Enregistré ✓" : "Enregistrer"}
          </button>
        </form>
      </div>
    </div>
  );
}
