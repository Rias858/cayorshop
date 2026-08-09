import { useEffect, useState } from "react";
import { Phone, MessageCircle, MapPin, Navigation, PackageCheck, Loader2, X } from "lucide-react";
import { delivererApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, googleMapsLink, whatsappLink, PAYMENT_METHOD_LABELS } from "../utils/format";

export default function DelivererDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [code, setCode] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    delivererApi.get("/deliverers/me/deliveries").then((res) => setDeliveries(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  const active = deliveries.filter((d) => d.status === "expediee");
  const done = deliveries.filter((d) => d.status === "livree");

  async function handleConfirm(e) {
    e.preventDefault();
    setError("");
    setConfirming(true);
    try {
      await delivererApi.put(`/deliverers/me/orders/${confirmTarget.id}/confirm`, { code });
      setConfirmTarget(null);
      setCode("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Code incorrect.");
    } finally {
      setConfirming(false);
    }
  }

  if (loading) return <Loader label="Chargement de vos livraisons..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-bold mb-3">Livraisons en cours ({active.length})</h1>
        {active.length === 0 ? (
          <div className="card p-6 text-center text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">
            Aucune livraison assignée pour le moment.
          </div>
        ) : (
          <div className="space-y-4">
            {active.map((order) => (
              <div key={order.id} className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold text-sm">{order.order_number}</p>
                  <span className="badge bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-blueLight">
                    {order.items.length} article{order.items.length > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="space-y-1.5 text-sm mb-3">
                  <p className="font-medium">{order.customer_name}</p>
                  <p className="text-cayor-charcoal/65 dark:text-cayor-sand/65 flex items-start gap-1.5">
                    <MapPin size={14} className="mt-0.5 shrink-0" /> {order.delivery_address}, {order.commune}
                  </p>
                  <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">
                    Paiement : {PAYMENT_METHOD_LABELS[order.payment_method]} · Total {formatPrice(order.total)}
                  </p>
                  {order.notes && <p className="text-xs italic text-cayor-charcoal/55 dark:text-cayor-sand/55">Note : {order.notes}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <a href={`tel:${order.customer_phone}`} className="btn-outline !py-2 text-xs justify-center">
                    <Phone size={13} /> Appeler
                  </a>
                  <a href={whatsappLink(order.customer_phone)} target="_blank" rel="noreferrer" className="btn-outline !py-2 text-xs justify-center">
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                  {order.delivery_lat && order.delivery_lng && (
                    <a
                      href={googleMapsLink(order.delivery_lat, order.delivery_lng)}
                      target="_blank" rel="noreferrer"
                      className="btn-outline !py-2 text-xs justify-center col-span-2"
                    >
                      <Navigation size={13} /> Ouvrir l'itinéraire (Google Maps)
                    </a>
                  )}
                </div>

                <button onClick={() => { setConfirmTarget(order); setCode(""); setError(""); }} className="btn-accent w-full text-sm">
                  <PackageCheck size={15} /> Confirmer la livraison
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {done.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-3">Livrées récemment</h2>
          <div className="space-y-2">
            {done.map((order) => (
              <div key={order.id} className="card p-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{order.order_number}</p>
                  <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{order.customer_name}</p>
                </div>
                <span className="badge bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300">Livrée ✓</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleConfirm} className="card p-6 w-full max-w-sm relative">
            <button type="button" onClick={() => setConfirmTarget(null)} className="absolute top-4 right-4 text-cayor-charcoal/50 dark:text-cayor-sand/50">
              <X size={18} />
            </button>
            <h3 className="font-semibold mb-1">Confirmer la livraison</h3>
            <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-4">
              Demandez le code à 4 chiffres au client — il lui a été communiqué lors de sa commande.
            </p>
            <input
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={4}
              placeholder="0000"
              className="input-field text-center text-2xl tracking-[0.5em] font-display"
            />
            {error && <p className="text-sm text-cayor-coral bg-cayor-coral/10 rounded-md p-2.5 mt-3">{error}</p>}
            <button type="submit" disabled={confirming} className="btn-accent w-full mt-4">
              {confirming ? <Loader2 size={16} className="animate-spin" /> : <PackageCheck size={16} />} Valider la livraison
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
