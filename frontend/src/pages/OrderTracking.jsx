import { useState } from "react";
import { Search, Package, MapPin, CreditCard, Loader2, ShieldCheck, Truck } from "lucide-react";
import api from "../api/axios";
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PAYMENT_METHOD_LABELS } from "../utils/format";

const STEPS = ["en_attente", "confirmee", "expediee", "livree"];

export default function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const { data } = await api.get(`/orders/track/${orderNumber.trim()}`);
      setOrder(data);
    } catch {
      setError("Aucune commande trouvée avec ce numéro. Vérifiez et réessayez.");
    } finally {
      setLoading(false);
    }
  }

  const currentStep = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="container-shop py-10 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold font-display mb-2">Suivre ma commande</h1>
        <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">
          Entrez le numéro reçu après votre commande (ex : CYS-20260807-1234)
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Numéro de commande"
          className="input-field"
        />
        <button type="submit" disabled={loading} className="btn-primary shrink-0">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} Suivre
        </button>
      </form>

      {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-3 mb-6">{error}</p>}

      {order && (
        <div className="space-y-5">
          {order.status === "annulee" ? (
            <div className="card p-5 border-l-4 border-cayor-coral">
              <p className="font-semibold text-cayor-coral">Cette commande a été annulée.</p>
            </div>
          ) : (
            <div className="card p-5">
              <div className="flex justify-between items-center">
                {STEPS.map((step, i) => (
                  <div key={step} className="flex-1 flex flex-col items-center relative">
                    {i > 0 && (
                      <div className={`absolute top-3.5 right-1/2 w-full h-0.5 -z-10 ${i <= currentStep ? "bg-cayor-blue" : "bg-black/10 dark:bg-white/10"}`} />
                    )}
                    <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      i <= currentStep ? "bg-cayor-blue text-white" : "bg-black/10 dark:bg-white/10 text-cayor-charcoal/40 dark:text-cayor-sand/40"
                    }`}>
                      {i + 1}
                    </div>
                    <p className="text-[11px] text-center mt-2 font-medium">{ORDER_STATUS_LABELS[step]}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="font-semibold">{order.order_number}</p>
              <span className={`badge ${ORDER_STATUS_COLORS[order.status]}`}>{ORDER_STATUS_LABELS[order.status]}</span>
            </div>
            <div className="space-y-3">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center gap-3">
                  <img src={it.image} alt={it.product_name} className="h-12 w-12 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{it.product_name}</p>
                    <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">Qté : {it.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold shrink-0">{formatPrice(it.unit_price * it.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-black/10 dark:border-cayor-borderDark mt-4 pt-3 flex justify-between font-semibold">
              <span>Total</span><span className="font-display">{formatPrice(order.total)}</span>
            </div>
          </div>

          {order.status !== "livree" && order.status !== "annulee" && (
            <div className="card p-5 border-l-4 border-cayor-blue">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck size={16} className="text-cayor-blue dark:text-cayor-gold" />
                <p className="font-semibold text-sm">Code de confirmation de livraison</p>
              </div>
              <p className="font-display font-bold text-xl tracking-widest text-cayor-blue dark:text-cayor-gold">
                {order.delivery_confirmation_code}
              </p>
              <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mt-1">
                À communiquer uniquement au livreur, à la remise du colis.
              </p>
            </div>
          )}

          {order.deliverer_name && (
            <div className="card p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-gold shrink-0">
                <Truck size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Votre livreur</p>
                <p className="text-sm font-semibold">{order.deliverer_name} · {order.deliverer_vehicle}</p>
              </div>
              <a href={`tel:${order.deliverer_phone}`} className="btn-outline !py-1.5 !px-3 text-xs shrink-0">Appeler</a>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="card p-4 flex items-start gap-2.5">
              <MapPin size={16} className="text-cayor-blue dark:text-cayor-gold mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Livraison</p>
                <p className="text-sm">{order.delivery_address}, {order.commune}</p>
              </div>
            </div>
            <div className="card p-4 flex items-start gap-2.5">
              <CreditCard size={16} className="text-cayor-blue dark:text-cayor-gold mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Paiement</p>
                <p className="text-sm">{PAYMENT_METHOD_LABELS[order.payment_method]}</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-center text-cayor-charcoal/50 dark:text-cayor-sand/50">
            Commande passée le {formatDateTime(order.created_at)}
          </p>
        </div>
      )}
    </div>
  );
}
