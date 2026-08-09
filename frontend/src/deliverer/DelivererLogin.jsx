import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bike, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import WaxStrip from "../components/WaxStrip";

export default function DelivererLogin() {
  const { loginDeliverer, deliverer } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (deliverer) navigate("/livreur", { replace: true });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginDeliverer(form.phone, form.password);
      navigate("/livreur");
    } catch (err) {
      setError(err.response?.data?.message || "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cayor-night relative overflow-hidden px-4">
      <div className="absolute inset-0 wax-pattern-bg" />
      <div className="relative w-full max-w-sm">
        <div className="text-center mb-6">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-cayor-gold text-cayor-night mb-3">
            <Bike size={26} />
          </span>
          <h1 className="font-display font-bold text-2xl text-white">CayorShop</h1>
          <p className="text-sm text-cayor-sand/60">Espace livreur</p>
        </div>

        <div className="bg-white dark:bg-cayor-surfaceDark rounded-xl2 overflow-hidden shadow-2xl">
          <WaxStrip />
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="label-field">Numéro de téléphone</label>
              <input required className="input-field" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="770001122" />
            </div>
            <div>
              <label className="label-field">Mot de passe</label>
              <input required type="password" className="input-field" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
            </div>
            {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-2.5">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Bike size={16} />} Se connecter
            </button>
          </form>
        </div>
        <p className="text-xs text-cayor-sand/50 text-center mt-4">Démo : 770001122 / Livreur@2026</p>
      </div>
    </div>
  );
}
