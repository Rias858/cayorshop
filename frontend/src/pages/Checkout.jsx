import { useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Truck, Smartphone, Banknote, Loader2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { formatPrice } from "../utils/format";

const COMMUNES = [
  "Thiès Nord", "Thiès Est", "Thiès Sud", "Mbour", "Tivaouane", "Khombole", "Pout", "Autre commune (région de Thiès)", "Hors région de Thiès",
];

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { customer } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: customer?.name || "",
    customer_phone: customer?.phone || "",
    customer_email: customer?.email || "",
    delivery_address: customer?.address || "",
    commune: customer?.commune || "",
    payment_method: "cod",
    mobile_number: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isThies = form.commune && !form.commune.toLowerCase().includes("hors");
  const deliveryFee = subtotal >= 50000 ? 0 : isThies ? 1000 : 2500;
  const total = subtotal + deliveryFee;

  const paymentOptions = useMemo(
    () => [
      { value: "cod", label: "Paiement à la livraison", desc: "Réglez en espèces à la réception", icon: Banknote },
      { value: "wave", label: "Wave", desc: "Paiement mobile via Wave", icon: Smartphone },
      { value: "orange_money", label: "Orange Money", desc: "Paiement mobile Orange Money", icon: Smartphone },
    ],
    []
  );

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/orders", {
        items: items.map((it) => ({ product_id: it.id, quantity: it.quantity })),
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
        customer_email: form.customer_email || undefined,
        delivery_address: form.delivery_address,
        commune: form.commune,
        payment_method: form.payment_method,
        notes: form.notes || undefined,
      });
      clearCart();
      navigate(`/confirmation/${data.order_number}`);
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de la commande.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-shop py-20 text-center">
        <h1 className="text-xl font-semibold mb-2">Votre panier est vide</h1>
        <Link to="/boutique" className="btn-primary mt-4 inline-flex">Découvrir la boutique</Link>
      </div>
    );
  }

  return (
    <div className="container-shop py-8">
      <h1 className="text-2xl sm:text-3xl font-bold font-display mb-6">Finaliser ma commande</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Livraison */}
          <div className="card p-5">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Truck size={17}/> Informations de livraison</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Nom complet</label>
                <input required name="customer_name" value={form.customer_name} onChange={handleChange} className="input-field" placeholder="Ex : Fatou Diop" />
              </div>
              <div>
                <label className="label-field">Téléphone</label>
                <input required name="customer_phone" value={form.customer_phone} onChange={handleChange} className="input-field" placeholder="77 123 45 67" />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Email (optionnel)</label>
                <input type="email" name="customer_email" value={form.customer_email} onChange={handleChange} className="input-field" placeholder="vous@exemple.com" />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Adresse de livraison</label>
                <input required name="delivery_address" value={form.delivery_address} onChange={handleChange} className="input-field" placeholder="Quartier, rue, repère..." />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Commune</label>
                <select required name="commune" value={form.commune} onChange={handleChange} className="input-field">
                  <option value="">Sélectionnez votre commune</option>
                  {COMMUNES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Note pour le livreur (optionnel)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} className="input-field resize-none" placeholder="Ex : appeler en arrivant" />
              </div>
            </div>
          </div>

          {/* Paiement */}
          <div className="card p-5">
            <h2 className="font-semibold mb-4">Mode de paiement</h2>
            <div className="space-y-2.5">
              {paymentOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                    form.payment_method === opt.value
                      ? "border-cayor-blue bg-cayor-blueSoft dark:bg-cayor-blue/10"
                      : "border-black/10 dark:border-cayor-borderDark hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={opt.value}
                    checked={form.payment_method === opt.value}
                    onChange={handleChange}
                    className="accent-cayor-blue"
                  />
                  <opt.icon size={18} className="text-cayor-blue dark:text-cayor-gold shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">{opt.label}</p>
                    <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            {form.payment_method !== "cod" && (
              <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mt-3 bg-cayor-goldSoft dark:bg-cayor-gold/10 rounded-md p-3">
                Après validation, notre équipe vous contactera au {form.customer_phone || "numéro renseigné"} pour
                confirmer le paiement {opt_label(form.payment_method)}.
              </p>
            )}
          </div>

          {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-3">{error}</p>}
        </div>

        {/* Résumé */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h2 className="font-semibold mb-4">Résumé</h2>
            <div className="space-y-2 max-h-56 overflow-y-auto mb-4 pr-1">
              {items.map((it) => (
                <div key={it.id} className="flex justify-between text-sm">
                  <span className="text-cayor-charcoal/70 dark:text-cayor-sand/70 truncate pr-2">
                    {it.name} <span className="text-cayor-charcoal/40 dark:text-cayor-sand/40">×{it.quantity}</span>
                  </span>
                  <span className="font-medium shrink-0">{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-black/10 dark:border-cayor-borderDark pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-cayor-charcoal/70 dark:text-cayor-sand/70">Sous-total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cayor-charcoal/70 dark:text-cayor-sand/70">Livraison</span>
                <span>{deliveryFee === 0 ? "Gratuite" : formatPrice(deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-black/10 dark:border-cayor-borderDark">
                <span>Total</span>
                <span className="font-display">{formatPrice(total)}</span>
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn-accent w-full mt-5">
              {submitting ? <><Loader2 size={16} className="animate-spin" /> Traitement...</> : "Confirmer ma commande"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function opt_label(method) {
  if (method === "wave") return "Wave";
  if (method === "orange_money") return "Orange Money";
  return "";
}
