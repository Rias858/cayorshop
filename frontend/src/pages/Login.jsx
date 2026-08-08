import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogIn, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { loginCustomer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginCustomer(form.email, form.password);
      navigate(location.state?.from || "/mon-compte");
    } catch (err) {
      setError(err.response?.data?.message || "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-shop py-16 max-w-md mx-auto">
      <div className="card p-7">
        <h1 className="text-xl font-bold font-display mb-1">Bon retour parmi nous</h1>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-6">
          Connectez-vous pour suivre vos commandes et accélérer vos achats.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field">Adresse email</label>
            <input required type="email" className="input-field" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="vous@exemple.com" />
          </div>
          <div>
            <label className="label-field">Mot de passe</label>
            <input required type="password" className="input-field" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
          </div>
          {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-2.5">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <LogIn size={16} />} Se connecter
          </button>
        </form>
        <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mt-3 text-center">
          Démo : client@cayorshop.sn / Client@2026
        </p>
        <p className="text-sm text-center mt-5">
          Pas encore de compte ? <Link to="/inscription" className="text-cayor-blue dark:text-cayor-gold font-semibold hover:underline">Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}
