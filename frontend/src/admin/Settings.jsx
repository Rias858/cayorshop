import { useEffect, useState } from "react";
import { Save, Loader2 } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";

const FIELDS = [
  { key: "store_name", label: "Nom de la boutique" },
  { key: "store_tagline", label: "Slogan" },
  { key: "store_phone", label: "Téléphone de contact" },
  { key: "store_email", label: "Email de contact" },
  { key: "store_address", label: "Adresse" },
  { key: "wave_merchant_number", label: "Numéro marchand Wave" },
  { key: "orange_money_merchant_number", label: "Numéro marchand Orange Money" },
  { key: "store_opening_time", label: "Heure d'ouverture (HH:MM)" },
  { key: "store_closing_time", label: "Heure de fermeture (HH:MM)" },
  { key: "delivery_fee_thies", label: "Frais de livraison — Thiès (FCFA)", type: "number" },
  { key: "delivery_fee_other", label: "Frais de livraison — Hors Thiès (FCFA)", type: "number" },
  { key: "free_delivery_threshold", label: "Seuil de livraison gratuite (FCFA)", type: "number" },
];

export default function Settings() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    adminApi.get("/settings").then((res) => setForm(res.data)).finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const { data } = await adminApi.put("/settings", form);
      setForm(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loader label="Chargement des paramètres..." />;

  return (
    <div className="max-w-2xl">
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h2 className="font-semibold text-lg mb-1">Paramètres de la boutique</h2>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-4">
          Ces informations sont utilisées pour le calcul des frais de livraison et affichées sur le site public.
          Les horaires déterminent le badge « hors horaires » affiché sur les commandes passées en dehors de
          l'ouverture de la boutique (format 24h, ex : 08:30).
        </p>
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="label-field">{f.label}</label>
            <input
              type={f.type || "text"}
              value={form[f.key] || ""}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="input-field"
            />
          </div>
        ))}
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saved ? "Enregistré ✓" : "Enregistrer les paramètres"}
        </button>
      </form>
    </div>
  );
}
