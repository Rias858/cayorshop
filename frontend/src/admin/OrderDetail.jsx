import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Phone, Mail, CreditCard, Loader2, Bike, Navigation, ShieldCheck, Gift, Printer, Clock } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, googleMapsLink } from "../utils/format";

const STATUS_OPTIONS = ["en_attente", "confirmee", "expediee", "livree", "annulee"];
const PAYMENT_STATUS_OPTIONS = ["en_attente_paiement", "paye", "echoue"];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [deliverers, setDeliverers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  function load() {
    Promise.all([adminApi.get(`/orders/${id}`), adminApi.get("/deliverers")]).then(([o, d]) => {
      setOrder(o.data);
      setDeliverers(d.data.filter((x) => x.status === "actif"));
    }).finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [id]);

  async function updateStatus(status) {
    setUpdating(true);
    try {
      await adminApi.put(`/orders/${id}/status`, { status });
      load();
    } finally {
      setUpdating(false);
    }
  }

  async function updatePaymentStatus(payment_status) {
    setUpdating(true);
    try {
      await adminApi.put(`/orders/${id}/payment-status`, { payment_status });
      load();
    } finally {
      setUpdating(false);
    }
  }

  async function assignDeliverer(deliverer_id) {
    setUpdating(true);
    try {
      await adminApi.put(`/orders/${id}/assign-deliverer`, { deliverer_id: deliverer_id || null });
      load();
    } finally {
      setUpdating(false);
    }
  }

  if (loading) return <Loader label="Chargement de la commande..." />;
  if (!order) return <p>Commande introuvable.</p>;

  return (
    <div className="max-w-4xl">
      <Link to="/admin/commandes" className="inline-flex items-center gap-1.5 text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 hover:text-cayor-blue dark:hover:text-cayor-gold mb-4">
        <ArrowLeft size={15} /> Retour aux commandes
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-xl font-bold font-display">{order.order_number}</h2>
          <p className="text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">Passée le {formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/admin/commandes/${id}/carte`} className="btn-outline text-sm !py-2"><Printer size={14} /> Carte de remerciement</Link>
          {order.placed_after_hours === 1 && (
            <span className="badge text-sm bg-cayor-coral/10 text-cayor-coral" title={`Traitement prévu le ${formatDateTime(order.expected_processing_at)}`}>
              <Clock size={12} /> Hors horaires
            </span>
          )}
          <span className={`badge text-sm ${ORDER_STATUS_COLORS[order.status]}`}>{ORDER_STATUS_LABELS[order.status]}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 space-y-5">
          <div className="card p-5">
            <h3 className="font-semibold mb-4">Articles ({order.items.length})</h3>
            <div className="space-y-3">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center gap-3">
                  <img src={it.image} alt={it.product_name} className="h-12 w-12 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{it.product_name}</p>
                    <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">{formatPrice(it.unit_price)} × {it.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold shrink-0">{formatPrice(it.unit_price * it.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-black/10 dark:border-cayor-borderDark mt-4 pt-3 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-cayor-charcoal/65 dark:text-cayor-sand/65">Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-cayor-charcoal/65 dark:text-cayor-sand/65">Livraison</span><span>{order.delivery_fee === 0 ? "Gratuite" : formatPrice(order.delivery_fee)}</span></div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400"><span>Réduction fidélité</span><span>-{formatPrice(order.discount_amount)}</span></div>
              )}
              <div className="flex justify-between font-semibold text-base pt-1.5"><span>Total</span><span className="font-display">{formatPrice(order.total)}</span></div>
              {order.loyalty_points_earned > 0 && (
                <div className="flex justify-between text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 pt-1">
                  <span className="flex items-center gap-1"><Gift size={12} /> Points fidélité</span>
                  <span>{order.loyalty_points_credited > 0 ? `${order.loyalty_points_credited} crédités ✓` : `${order.loyalty_points_earned} à créditer à la livraison`}</span>
                </div>
              )}
            </div>
            {order.notes && (
              <div className="mt-4 bg-cayor-goldSoft dark:bg-cayor-gold/10 rounded-md p-3 text-sm">
                <span className="font-semibold">Note client : </span>{order.notes}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h3 className="font-semibold mb-4">Mettre à jour le statut de la commande</h3>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  disabled={updating || order.status === s}
                  onClick={() => updateStatus(s)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-100 ${
                    order.status === s
                      ? "bg-cayor-blue text-white"
                      : "bg-black/5 dark:bg-white/10 text-cayor-charcoal/70 dark:text-cayor-sand/70 hover:bg-black/10 dark:hover:bg-white/15"
                  }`}
                >
                  {ORDER_STATUS_LABELS[s]}
                </button>
              ))}
              {updating && <Loader2 size={16} className="animate-spin text-cayor-blue" />}
            </div>
            {order.status === "livree" && order.customer_confirmed_at && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-3 flex items-center gap-1.5">
                <ShieldCheck size={13} /> Livraison confirmée par code le {formatDateTime(order.customer_confirmed_at)}
              </p>
            )}
          </div>

          <div className="card p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Bike size={16} /> Livraison</h3>
            <label className="label-field">Livreur assigné</label>
            <select
              value={order.deliverer_id || ""}
              onChange={(e) => assignDeliverer(e.target.value ? Number(e.target.value) : null)}
              disabled={updating}
              className="input-field text-sm mb-3"
            >
              <option value="">Aucun livreur assigné</option>
              {deliverers.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>)}
            </select>

            {order.deliverer_name && (
              <div className="flex items-center gap-2 text-sm mb-3">
                <a href={`tel:${order.deliverer_phone}`} className="btn-outline !py-1.5 !px-3 text-xs"><Phone size={12} /> {order.deliverer_phone}</a>
              </div>
            )}

            <div className="bg-cayor-blueSoft dark:bg-cayor-blue/10 rounded-md p-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 mb-0.5">Code de confirmation</p>
                <p className="font-display font-bold tracking-widest">{order.delivery_confirmation_code}</p>
              </div>
              {order.delivery_lat && order.delivery_lng && (
                <a href={googleMapsLink(order.delivery_lat, order.delivery_lng)} target="_blank" rel="noreferrer" className="btn-outline !py-1.5 !px-3 text-xs">
                  <Navigation size={12} /> Itinéraire
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="font-semibold mb-3">Client</h3>
            <p className="text-sm font-medium mb-2">{order.customer_name}</p>
            <div className="space-y-2 text-sm text-cayor-charcoal/70 dark:text-cayor-sand/70">
              <p className="flex items-center gap-2"><Phone size={14} /> {order.customer_phone}</p>
              {order.customer_email && <p className="flex items-center gap-2"><Mail size={14} /> {order.customer_email}</p>}
              <p className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0" /> {order.delivery_address}, {order.commune}</p>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><CreditCard size={16} /> Paiement</h3>
            <p className="text-sm mb-3">{PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}</p>
            <label className="label-field">Statut du paiement</label>
            <select
              value={order.payment_status}
              onChange={(e) => updatePaymentStatus(e.target.value)}
              disabled={updating}
              className="input-field text-sm"
            >
              {PAYMENT_STATUS_OPTIONS.map((v) => <option key={v} value={v}>{PAYMENT_STATUS_LABELS[v] || v}</option>)}
            </select>
            <p className="text-[11px] text-cayor-charcoal/50 dark:text-cayor-sand/50 mt-2">
              À confirmer manuellement après réception du paiement mobile money.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
