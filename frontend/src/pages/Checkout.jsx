import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Truck, Smartphone, Loader2, MapPin, Tag, CheckCircle2, Clock } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { formatPrice, THIES_CENTER } from "../utils/format";
import LocationPicker from "../components/LocationPicker";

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
    payment_method: "wave",
    notes: "",
  });
  const [location, setLocation] = useState(THIES_CENTER);
  const [settings, setSettings] = useState({});
  const [storeStatus, setStoreStatus] = useState(null);
  const [loyaltyCode, setLoyaltyCode] = useState("");
  const [loyaltyCheck, setLoyaltyCheck] = useState(null); // { valid, message }
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/settings").then((res) => setSettings(res.data));
    api.get("/settings/store-status").then((res) => setStoreStatus(res.data)).catch(() => {});
  }, []);

  const isThies = form.commune && !form.commune.toLowerCase().includes("hors");
  const baseDeliveryFee = subtotal >= Number(settings.free_delivery_threshold || 50000)
    ? 0
    : isThies
    ? Number(settings.delivery_fee_thies || 1000)
    : Number(settings.delivery_fee_other || 2500);

  // Estimation locale (le calcul définitif et sécurisé est fait côté serveur)
  const estimatedDiscount = loyaltyCheck?.valid && loyaltyCheck.type === "reduction" ? Number(loyaltyCheck.value) : 0;
  const estimatedDeliveryFee = loyaltyCheck?.valid && loyaltyCheck.type === "livraison_gratuite" ? 0 : baseDeliveryFee;
  const estimatedTotal = Math.max(0, subtotal + estimatedDeliveryFee - estimatedDiscount);
  const pointsToEarn = Math.floor((subtotal - estimatedDiscount) / 100);

  const paymentOptions = useMemo(
    () => [
      { value: "wave", label: "Wave", desc: "Paiement mobile via Wave", icon: Smartphone, number: settings.wave_merchant_number },
      { value: "orange_money", label: "Orange Money", desc: "Paiement mobile Orange Money", icon: Smartphone, number: settings.orange_money_merchant_number },
    ],
    [settings]
  );
  const selectedPayment = paymentOptions.find((p) => p.value === form.payment_method);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function checkLoyaltyCode() {
    if (!loyaltyCode.trim()) return setLoyaltyCheck(null);
    if (!customer) {
      setLoyaltyCheck({ valid: false, message: "Connectez-vous pour utiliser un code de fidélité." });
      return;
    }
    try {
      const { data } = await api.get("/loyalty/me");
      const match = data.redemptions.find(
        (r) => r.code.toUpperCase() === loyaltyCode.trim().toUpperCase() && r.status === "active"
      );
      if (!match) {
        setLoyaltyCheck({ valid: false, message: "Code introuvable ou déjà utilisé." });
      } else {
        setLoyaltyCheck({ valid: true, type: match.type, value: match.value, message: `Récompense appliquée : ${match.reward_name}` });
      }
    } catch {
      setLoyaltyCheck({ valid: false, message: "Impossible de vérifier ce code pour le moment." });
    }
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
        delivery_lat: location.lat,
        delivery_lng: location.lng,
        loyalty_code: loyaltyCheck?.valid ? loyaltyCode.trim() : undefined,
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
                <label className="label-field flex items-center gap-1.5"><MapPin size={12} /> Position exacte de livraison (recommandé)</label>
                <LocationPicker value={location} onChange={(lat, lng) => setLocation({ lat, lng })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label-field">Note pour le livreur (optionnel)</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} className="input-field resize-none" placeholder="Ex : bâtiment bleu, 2ème étage" />
              </div>
            </div>
          </div>

          {/* Paiement */}
          <div className="card p-5">
            <h2 className="font-semibold mb-1">Mode de paiement</h2>
            <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 mb-4">
              CayorShop est une boutique 100% en ligne : le paiement se fait exclusivement par mobile money, avant expédition.
            </p>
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
            {selectedPayment && (
              <div className="text-xs text-cayor-charcoal/70 dark:text-cayor-sand/70 mt-3 bg-cayor-goldSoft dark:bg-cayor-gold/10 rounded-md p-3 space-y-1">
                <p>
                  Après validation, envoyez le montant total au <strong>{selectedPayment.number || "numéro communiqué par notre équipe"}</strong> ({selectedPayment.label}),
                  puis notre équipe confirmera votre commande.
                </p>
                <p>Votre numéro de commande servira de référence pour le paiement.</p>
              </div>
            )}
          </div>

          {/* Code fidélité */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3 flex items-center gap-2"><Tag size={17} /> Code de fidélité Teranga Rewards</h2>
            <div className="flex gap-2">
              <input
                value={loyaltyCode}
                onChange={(e) => { setLoyaltyCode(e.target.value); setLoyaltyCheck(null); }}
                placeholder="Ex : TRG-A1B2C3D4"
                className="input-field text-sm"
              />
              <button type="button" onClick={checkLoyaltyCode} className="btn-outline text-sm shrink-0">Appliquer</button>
            </div>
            {loyaltyCheck && (
              <p className={`text-xs mt-2 flex items-center gap-1.5 ${loyaltyCheck.valid ? "text-emerald-600 dark:text-emerald-400" : "text-cayor-coral"}`}>
                {loyaltyCheck.valid && <CheckCircle2 size={13} />} {loyaltyCheck.message}
              </p>
            )}
            {!customer && (
              <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mt-2">
                <Link to="/connexion" className="underline">Connectez-vous</Link> pour gagner et utiliser des points de fidélité.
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
                <span>{estimatedDeliveryFee === 0 ? "Gratuite" : formatPrice(estimatedDeliveryFee)}</span>
              </div>
              {estimatedDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Réduction fidélité</span>
                  <span>-{formatPrice(estimatedDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-black/10 dark:border-cayor-borderDark">
                <span>Total</span>
                <span className="font-display">{formatPrice(estimatedTotal)}</span>
              </div>
            </div>
            {pointsToEarn > 0 && (
              <p className="text-xs text-cayor-gold bg-cayor-goldSoft dark:bg-cayor-gold/10 rounded-md p-2.5 mt-3 text-center">
                🎁 Vous gagnerez <strong>{pointsToEarn} points Teranga</strong> à la livraison confirmée
              </p>
            )}
            {storeStatus && !storeStatus.isOpen && (
              <p className="text-xs text-cayor-charcoal/70 dark:text-cayor-sand/70 bg-cayor-blueSoft dark:bg-cayor-blue/10 rounded-md p-2.5 mt-3 flex items-start gap-1.5">
                <Clock size={14} className="shrink-0 mt-0.5" />
                <span>
                  La boutique est actuellement fermée (ouverture {storeStatus.opensAtLabel} – {storeStatus.closesAtLabel}).
                  Votre commande sera prise en compte et traitée dès la prochaine ouverture.
                </span>
              </p>
            )}
            <button type="submit" disabled={submitting} className="btn-accent w-full mt-4">
              {submitting ? <><Loader2 size={16} className="animate-spin" /> Traitement...</> : "Confirmer ma commande"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
