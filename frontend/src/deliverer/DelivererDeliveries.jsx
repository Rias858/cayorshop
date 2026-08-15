import { useEffect, useState } from "react";
import { Phone, MessageCircle, MapPin, Navigation, PackageCheck, Loader2, X, Zap, Trophy, Medal } from "lucide-react";
import { delivererApi } from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, googleMapsLink, whatsappLink, PAYMENT_METHOD_LABELS } from "../utils/format";
import { useAuth } from "../context/AuthContext";

const TABS = [
  { key: "hub", label: "Disponibles" },
  { key: "mine", label: "Mes livraisons" },
  { key: "ranking", label: "Classement" },
];

export default function DelivererDeliveries() {
  const [tab, setTab] = useState("hub");

  return (
    <div>
      <div className="flex gap-2 mb-5 bg-black/5 dark:bg-white/5 rounded-lg p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
              tab === t.key ? "bg-white dark:bg-cayor-surfaceDark shadow-sm text-cayor-blue dark:text-cayor-gold" : "text-cayor-charcoal/60 dark:text-cayor-sand/60"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "hub" && <HubTab onClaimed={() => setTab("mine")} />}
      {tab === "mine" && <MyDeliveriesTab />}
      {tab === "ranking" && <RankingTab />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Onglet "Disponibles" — hub partagé entre tous les livreurs connectés
// ---------------------------------------------------------------------------
function HubTab({ onClaimed }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  function load() {
    setLoading(true);
    delivererApi.get("/deliverers/me/hub").then((res) => setOrders(res.data)).finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // rafraîchissement auto toutes les 15s
    return () => clearInterval(interval);
  }, []);

  async function claim(order) {
    setClaimingId(order.id);
    setFeedback(null);
    try {
      await delivererApi.put(`/deliverers/me/orders/${order.id}/claim`);
      setFeedback({ type: "success", message: `Livraison ${order.order_number} acceptée ! Retrouvez-la dans « Mes livraisons ».` });
      load();
      setTimeout(() => onClaimed?.(), 1200);
    } catch (err) {
      setFeedback({ type: "error", message: err.response?.data?.message || "Impossible d'accepter cette livraison." });
      load();
    } finally {
      setClaimingId(null);
    }
  }

  if (loading) return <Loader label="Recherche de livraisons disponibles..." />;

  return (
    <div>
      <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 mb-3">
        Ces commandes sont visibles par toute l'équipe. La première personne qui accepte obtient la livraison —
        la liste se rafraîchit automatiquement.
      </p>
      {feedback && (
        <p className={`text-xs rounded-md p-2.5 mb-3 ${feedback.type === "success" ? "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300" : "bg-cayor-coral/10 text-cayor-coral"}`}>
          {feedback.message}
        </p>
      )}
      {orders.length === 0 ? (
        <div className="card p-6 text-center text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60">
          Aucune livraison disponible pour le moment. Revenez bientôt !
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-sm">{order.order_number}</p>
                <span className="badge bg-cayor-blueSoft dark:bg-cayor-blue/15 text-cayor-blue dark:text-cayor-blueLight">
                  {order.items.length} article{order.items.length > 1 ? "s" : ""}
                </span>
              </div>
              <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65 flex items-start gap-1.5 mb-1">
                <MapPin size={13} className="mt-0.5 shrink-0" /> {order.delivery_address}, {order.commune}
              </p>
              <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mb-3">
                {PAYMENT_METHOD_LABELS[order.payment_method]} · Total {formatPrice(order.total)}
              </p>
              <button
                onClick={() => claim(order)}
                disabled={claimingId === order.id}
                className="btn-accent w-full text-sm"
              >
                {claimingId === order.id ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />} Accepter cette livraison
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Onglet "Mes livraisons" — assignées à moi (via hub ou assignation admin)
// ---------------------------------------------------------------------------
function MyDeliveriesTab() {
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
    <div>
      <h1 className="text-sm font-bold mb-3">Livraisons en cours ({active.length})</h1>
      {active.length === 0 ? (
        <div className="card p-6 text-center text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-4">
          Aucune livraison assignée. Consultez l'onglet « Disponibles » pour en accepter une.
        </div>
      ) : (
        <div className="space-y-4 mb-4">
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

// ---------------------------------------------------------------------------
// Onglet "Classement" — encourage la performance de l'équipe
// ---------------------------------------------------------------------------
function RankingTab() {
  const { deliverer } = useAuth();
  const [period, setPeriod] = useState("week");
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    delivererApi.get("/deliverers/me/leaderboard", { params: { period } })
      .then((res) => setRanking(res.data.ranking))
      .finally(() => setLoading(false));
  }, [period]);

  const medalColor = (i) => (i === 0 ? "#E8A33D" : i === 1 ? "#9CA3AF" : i === 2 ? "#B8462A" : null);

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {[{ v: "week", l: "Cette semaine" }, { v: "month", l: "Ce mois" }, { v: "all", l: "Tout" }].map((p) => (
          <button
            key={p.v}
            onClick={() => setPeriod(p.v)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${period === p.v ? "bg-cayor-blue text-white" : "bg-black/5 dark:bg-white/10 text-cayor-charcoal/70 dark:text-cayor-sand/70"}`}
          >
            {p.l}
          </button>
        ))}
      </div>
      {loading ? (
        <Loader label="Chargement du classement..." />
      ) : (
        <div className="card divide-y divide-black/5 dark:divide-white/5">
          {ranking.map((r, i) => {
            const isMe = deliverer && r.id === deliverer.id;
            return (
              <div key={r.id} className={`p-3.5 flex items-center gap-3 ${isMe ? "bg-cayor-goldSoft dark:bg-cayor-gold/10" : ""}`}>
                {medalColor(i) ? (
                  <Medal size={18} style={{ color: medalColor(i) }} />
                ) : (
                  <span className="w-[18px] text-center text-xs font-bold text-cayor-charcoal/40 dark:text-cayor-sand/40">{i + 1}</span>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{r.name} {isMe && <span className="text-xs font-normal text-cayor-gold">(vous)</span>}</p>
                  <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">{r.vehicle}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display font-bold">{r.deliveries_count}</p>
                  <p className="text-[10px] text-cayor-charcoal/50 dark:text-cayor-sand/50">livraisons</p>
                </div>
              </div>
            );
          })}
          {ranking.length === 0 && <p className="text-center py-8 text-sm text-cayor-charcoal/50 dark:text-cayor-sand/50">Aucune donnée pour cette période.</p>}
        </div>
      )}
      <p className="text-[11px] text-cayor-charcoal/45 dark:text-cayor-sand/45 mt-3 flex items-center gap-1.5 justify-center">
        <Trophy size={12} /> Classement basé sur le nombre de livraisons confirmées.
      </p>
    </div>
  );
}
