import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { registerCustomer } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", address: "", commune: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await registerCustomer(form);
      navigate("/mon-compte");
    } catch (err) {
      setError(err.response?.data?.message || "Inscription impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-shop py-16 max-w-md mx-auto">
      <div className="card p-7">
        <h1 className="text-xl font-bold font-display mb-1">Créer un compte</h1>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-6">
          Rejoignez CayorShop pour une expérience d'achat encore plus rapide.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Nom complet</label>
            <input required name="name" value={form.name} onChange={handleChange} className="input-field" placeholder="Fatou Diop" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Email</label>
              <input required type="email" name="email" value={form.email} onChange={handleChange} className="input-field" placeholder="vous@exemple.com" />
            </div>
            <div>
              <label className="label-field">Téléphone</label>
              <input required name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="77 123 45 67" />
            </div>
          </div>
          <div>
            <label className="label-field">Adresse (optionnel)</label>
            <input name="address" value={form.address} onChange={handleChange} className="input-field" placeholder="Quartier, rue..." />
          </div>
          <div>
            <label className="label-field">Commune (optionnel)</label>
            <input name="commune" value={form.commune} onChange={handleChange} className="input-field" placeholder="Thiès Nord" />
          </div>
          <div>
            <label className="label-field">Mot de passe</label>
            <input required type="password" minLength={6} name="password" value={form.password} onChange={handleChange} className="input-field" placeholder="6 caractères minimum" />
          </div>
          {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-2.5">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />} Créer mon compte
          </button>
        </form>
        <p className="text-sm text-center mt-5">
          Déjà inscrit ? <Link to="/connexion" className="text-cayor-blue dark:text-cayor-gold font-semibold hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
