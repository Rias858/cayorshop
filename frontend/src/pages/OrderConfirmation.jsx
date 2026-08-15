import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, Copy, Check, ShieldCheck, Clock } from "lucide-react";
import api from "../api/axios";
import Loader from "../components/Loader";
import { formatPrice, formatDateTime, PAYMENT_METHOD_LABELS } from "../utils/format";

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .get(`/orders/track/${orderNumber}`)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  function copyOrderNumber() {
    navigator.clipboard.writeText(orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (loading) return <Loader label="Récupération de votre commande..." />;
  if (!order) {
    return (
      <div className="container-shop py-20 text-center">
        <h1 className="text-xl font-semibold mb-2">Commande introuvable</h1>
        <Link to="/" className="text-cayor-blue dark:text-cayor-gold hover:underline">Retour à l'accueil</Link>
      </div>
    );
  }

  return (
    <div className="container-shop py-12 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-400/15">
          <CheckCircle2 size={32} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <h1 className="text-2xl font-bold font-display mb-2">Commande confirmée !</h1>
        <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65">
          Merci {order.customer_name.split(" ")[0]}, votre commande a bien été enregistrée. Notre équipe vous contactera
          au {order.customer_phone} pour la livraison.
        </p>
      </div>

      <div className="card p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">Numéro de commande</p>
            <p className="font-display font-bold text-lg">{order.order_number}</p>
          </div>
          <button onClick={copyOrderNumber} className="btn-outline !py-1.5 !px-3 text-xs">
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? "Copié" : "Copier"}
          </button>
        </div>
        <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 bg-cayor-goldSoft dark:bg-cayor-gold/10 rounded-md p-3">
          Conservez ce numéro : il vous permet de suivre votre commande à tout moment depuis la page « Suivre ma commande ».
        </p>
      </div>

      <div className="card p-5 mb-5 border-l-4 border-cayor-blue">
        <div className="flex items-center gap-2 mb-1.5">
          <ShieldCheck size={17} className="text-cayor-blue dark:text-cayor-gold" />
          <p className="font-semibold text-sm">Votre code de confirmation de livraison</p>
        </div>
        <p className="font-display font-bold text-2xl tracking-widest text-cayor-blue dark:text-cayor-gold mb-1.5">
          {order.delivery_confirmation_code}
        </p>
        <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60">
          Communiquez ce code au livreur uniquement au moment de la remise de votre colis — cela nous permet de
          garantir que votre commande vous a bien été livrée en main propre.
        </p>
      </div>

      <div className="card p-5 mb-5 bg-cayor-goldSoft dark:bg-cayor-gold/10 border-none">
        <p className="text-sm font-semibold mb-1">💳 Prochaine étape : paiement {PAYMENT_METHOD_LABELS[order.payment_method]}</p>
        <p className="text-xs text-cayor-charcoal/70 dark:text-cayor-sand/70">
          Envoyez le montant total ({formatPrice(order.total)}) via {PAYMENT_METHOD_LABELS[order.payment_method]} au
          numéro communiqué par notre équipe, en indiquant votre numéro de commande <strong>{order.order_number}</strong> en référence.
          Votre commande sera confirmée dès réception du paiement.
        </p>
      </div>

      {order.placed_after_hours === 1 && (
        <div className="card p-5 mb-5 flex items-start gap-2.5 border-l-4 border-cayor-blue">
          <Clock size={17} className="text-cayor-blue dark:text-cayor-gold mt-0.5 shrink-0" />
          <p className="text-xs text-cayor-charcoal/70 dark:text-cayor-sand/70">
            Votre commande a été passée en dehors de nos horaires d'ouverture. Elle sera examinée et validée par
            notre équipe dès la prochaine ouverture de la boutique{order.expected_processing_at ? `, le ${formatDateTime(order.expected_processing_at)}` : ""}.
          </p>
        </div>
      )}

      <div className="card p-5 mb-5">
        <h2 className="font-semibold mb-3">Articles commandés</h2>
        <div className="space-y-3">
          {order.items.map((it) => (
            <div key={it.id} className="flex items-center gap-3">
              <img src={it.image} alt={it.product_name} className="h-14 w-14 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{it.product_name}</p>
                <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">Qté : {it.quantity}</p>
              </div>
              <p className="text-sm font-semibold shrink-0">{formatPrice(it.unit_price * it.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-black/10 dark:border-cayor-borderDark mt-4 pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-cayor-charcoal/65 dark:text-cayor-sand/65">Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-cayor-charcoal/65 dark:text-cayor-sand/65">Livraison</span><span>{order.delivery_fee === 0 ? "Gratuite" : formatPrice(order.delivery_fee)}</span></div>
          <div className="flex justify-between font-semibold text-base pt-1.5"><span>Total</span><span className="font-display">{formatPrice(order.total)}</span></div>
        </div>
      </div>

      <div className="card p-5 mb-8 grid sm:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mb-1">Livraison</p>
          <p>{order.delivery_address}, {order.commune}</p>
        </div>
        <div>
          <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mb-1">Paiement</p>
          <p>{PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}</p>
        </div>
        <div>
          <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mb-1">Date de commande</p>
          <p>{formatDateTime(order.created_at)}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link to="/boutique" className="btn-primary flex-1">Continuer mes achats</Link>
        <Link to="/suivi-commande" className="btn-outline flex-1">Suivre ma commande</Link>
      </div>
    </div>
  );
}
