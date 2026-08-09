import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { adminApi } from "../api/axios";
import Loader from "../components/Loader";

const TIER_COLORS = { decouverte: "#7A4B8C", complice: "#2F4C86", ambassadeur: "#E8A33D", legende: "#E0633B" };

export default function ThankYouCard() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [customerLoyalty, setCustomerLoyalty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.get(`/orders/${id}`).then(async (res) => {
      setOrder(res.data);
      if (res.data.customer_id) {
        try {
          const custRes = await adminApi.get(`/customers/${res.data.customer_id}`);
          setCustomerLoyalty(custRes.data);
        } catch { /* client invité : pas de fidélité */ }
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) return <Loader label="Préparation de la carte..." />;
  if (!order) return <p className="p-8">Commande introuvable.</p>;

  const firstName = order.customer_name.split(" ")[0];
  const tierColor = TIER_COLORS[customerLoyalty?.tier?.toLowerCase()] || "#2F4C86";

  return (
    <div className="min-h-screen bg-cayor-sand dark:bg-cayor-ink py-10 print:bg-white print:py-0">
      <div className="container-shop no-print mb-6 flex items-center justify-between">
        <Link to={`/admin/commandes/${id}`} className="inline-flex items-center gap-1.5 text-sm text-cayor-charcoal/60 dark:text-cayor-sand/60 hover:text-cayor-blue dark:hover:text-cayor-gold">
          <ArrowLeft size={15} /> Retour à la commande
        </Link>
        <button onClick={() => window.print()} className="btn-primary text-sm !py-2">
          <Printer size={15} /> Imprimer la carte
        </button>
      </div>

      {/* Carte au format A6 paysage, prête à découper et glisser dans le colis */}
      <div className="mx-auto w-[420px] max-w-full print:w-full">
        <div className="relative overflow-hidden rounded-2xl print:rounded-none bg-cayor-night text-cayor-sand p-8 shadow-2xl print:shadow-none">
          <div className="absolute inset-0 wax-pattern-bg" />
          <div className="relative text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-cayor-gold text-cayor-night font-display font-bold text-xl mb-4">C</span>
            <p className="text-xs uppercase tracking-[0.2em] text-cayor-sand/60 mb-2">Merci pour votre confiance</p>
            <h1 className="font-display text-2xl font-bold mb-4">Cher(e) {firstName},</h1>
            <p className="text-sm text-cayor-sand/85 leading-relaxed mb-5">
              Toute l'équipe CayorShop vous remercie d'avoir choisi de faire vos achats chez nous. Chaque commande
              compte énormément et nous mettons du cœur à préparer chacun de vos colis, avec la même hospitalité
              que celle du Cayor.
            </p>

            {customerLoyalty && (
              <div className="rounded-xl bg-white/10 p-4 mb-5">
                <p className="text-xs text-cayor-sand/60 mb-1">Votre palier de fidélité</p>
                <p className="font-display font-bold text-lg" style={{ color: tierColor }}>{customerLoyalty.tier}</p>
                {order.loyalty_points_earned > 0 && (
                  <p className="text-xs text-cayor-sand/70 mt-1">+{order.loyalty_points_earned} points Teranga gagnés avec cette commande 🎉</p>
                )}
              </div>
            )}

            <p className="text-xs text-cayor-sand/60 mb-1">Commande</p>
            <p className="font-mono text-sm mb-5">{order.order_number}</p>

            <div className="h-px bg-white/15 mb-5" />
            <p className="font-display italic text-cayor-gold">Avec toute notre gratitude,</p>
            <p className="text-sm text-cayor-sand/80">L'équipe CayorShop — Thiès 🇸🇳</p>
          </div>
        </div>
        <p className="no-print text-center text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mt-4">
          Astuce : découpez cette carte, ajoutez-y votre ruban CayorShop, et glissez-la dans le colis avant expédition.
        </p>
      </div>
    </div>
  );
}
