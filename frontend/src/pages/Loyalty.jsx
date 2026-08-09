import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Gift, Truck, Percent, Crown, Loader2, Copy, Check, Award } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import WaxStrip from "../components/WaxStrip";
import { formatPrice, formatDate } from "../utils/format";

const TIER_ICONS = { decouverte: Sparkles, complice: Percent, ambassadeur: Truck, legende: Crown };

export default function Loyalty() {
  const { customer } = useAuth();
  const [tiers, setTiers] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  function load() {
    setLoading(true);
    const requests = [api.get("/loyalty/tiers"), api.get("/loyalty/rewards")];
    if (customer) requests.push(api.get("/loyalty/me"));
    Promise.all(requests)
      .then(([tiersRes, rewardsRes, meRes]) => {
        setTiers(tiersRes.data);
        setRewards(rewardsRes.data);
        if (meRes) setProfile(meRes.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [customer]);

  async function handleRedeem(reward) {
    setRedeeming(reward.id);
    setFeedback(null);
    try {
      const { data } = await api.post("/loyalty/redeem", { reward_id: reward.id });
      setFeedback({ type: "success", message: `Récompense échangée ! Votre code : ${data.code}` });
      load();
    } catch (err) {
      setFeedback({ type: "error", message: err.response?.data?.message || "Échange impossible." });
    } finally {
      setRedeeming(null);
    }
  }

  function copyCode(code) {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  }

  if (loading) return <Loader label="Chargement du programme de fidélité..." />;

  const currentTierKey = profile?.tier?.key;

  return (
    <div>
      <section className="bg-cayor-night text-cayor-sand relative overflow-hidden">
        <div className="absolute inset-0 wax-pattern-bg" />
        <div className="container-shop relative py-14 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium mb-4">
            <Sparkles size={13} /> Programme de fidélité
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3">Teranga Rewards</h1>
          <p className="text-cayor-sand/75 max-w-xl mx-auto">
            Chez CayorShop, chaque achat vous rapproche d'avantages exclusifs. Gagnez des points à chaque commande
            livrée, grimpez les paliers, et échangez vos points contre des récompenses.
          </p>
        </div>
        <WaxStrip />
      </section>

      {/* Mon solde (si connecté) */}
      {customer && profile && (
        <section className="container-shop py-10">
          <div className="card p-6 grid sm:grid-cols-3 gap-6 items-center">
            <div className="sm:col-span-1 text-center sm:text-left">
              <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 mb-1">Mon solde de points</p>
              <p className="font-display font-bold text-4xl text-cayor-blue dark:text-cayor-gold">{profile.loyalty_points}</p>
              <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50">{profile.loyalty_lifetime_points} points cumulés à vie</p>
            </div>
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-sm" style={{ color: profile.tier.color }}>Palier {profile.tier.name}</span>
                {profile.tier.next && (
                  <span className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55">
                    {profile.tier.next.pointsRemaining} points avant {profile.tier.next.name}
                  </span>
                )}
              </div>
              <div className="h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: profile.tier.next
                      ? `${Math.min(100, (profile.loyalty_lifetime_points / profile.tier.next.threshold) * 100)}%`
                      : "100%",
                    backgroundColor: profile.tier.color,
                  }}
                />
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {profile.tier.perks.map((perk) => (
                  <li key={perk} className="text-xs bg-cayor-blueSoft dark:bg-white/10 rounded-full px-3 py-1">{perk}</li>
                ))}
              </ul>
            </div>
          </div>

          {profile.redemptions?.filter((r) => r.status === "active").length > 0 && (
            <div className="mt-5">
              <h3 className="font-semibold text-sm mb-3">Mes codes disponibles</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {profile.redemptions.filter((r) => r.status === "active").map((r) => (
                  <div key={r.id} className="card p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{r.reward_name}</p>
                      <p className="font-display text-cayor-blue dark:text-cayor-gold tracking-wider">{r.code}</p>
                    </div>
                    <button onClick={() => copyCode(r.code)} className="btn-outline !py-1.5 !px-3 text-xs shrink-0">
                      {copiedCode === r.code ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mt-2">
                Utilisez ce code dans le champ « Code de fidélité » lors de votre prochaine commande.
              </p>
            </div>
          )}
        </section>
      )}

      {!customer && (
        <section className="container-shop py-8">
          <div className="card p-6 text-center">
            <p className="text-sm text-cayor-charcoal/65 dark:text-cayor-sand/65 mb-3">
              Connectez-vous pour suivre vos points et échanger vos récompenses.
            </p>
            <Link to="/connexion" className="btn-primary inline-flex">Se connecter</Link>
          </div>
        </section>
      )}

      {/* Paliers */}
      <section className="container-shop py-10">
        <h2 className="text-xl font-bold mb-6 text-center">Les paliers Teranga</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tiers.map((tier) => {
            const Icon = TIER_ICONS[tier.key] || Award;
            const isCurrent = tier.key === currentTierKey;
            return (
              <div
                key={tier.key}
                className={`card p-5 ${isCurrent ? "ring-2 ring-offset-2 dark:ring-offset-cayor-ink" : ""}`}
                style={isCurrent ? { borderColor: tier.color, "--tw-ring-color": tier.color } : {}}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full mb-3" style={{ backgroundColor: `${tier.color}22`, color: tier.color }}>
                  <Icon size={19} />
                </div>
                <h3 className="font-semibold mb-1">{tier.name}</h3>
                <p className="text-xs text-cayor-charcoal/55 dark:text-cayor-sand/55 mb-3">Dès {tier.threshold} points cumulés</p>
                <ul className="space-y-1.5 text-xs text-cayor-charcoal/70 dark:text-cayor-sand/70">
                  {tier.perks.map((p) => <li key={p}>• {p}</li>)}
                </ul>
                {isCurrent && <span className="badge mt-3 text-white" style={{ backgroundColor: tier.color }}>Votre palier actuel</span>}
              </div>
            );
          })}
        </div>
        <p className="text-center text-xs text-cayor-charcoal/50 dark:text-cayor-sand/50 mt-4">
          1 point Teranga gagné tous les 100 FCFA dépensés, crédité dès que votre commande est livrée et confirmée.
        </p>
      </section>

      {/* Catalogue de récompenses */}
      <section className="container-shop py-10">
        <h2 className="text-xl font-bold mb-6 text-center">Échangez vos points</h2>
        {feedback && (
          <p className={`text-sm text-center rounded-md p-3 mb-5 max-w-md mx-auto ${feedback.type === "success" ? "bg-emerald-100 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300" : "bg-cayor-coral/10 text-cayor-coral"}`}>
            {feedback.message}
          </p>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rewards.map((r) => {
            const canRedeem = customer && profile && profile.loyalty_points >= r.points_cost;
            return (
              <div key={r.id} className="card p-5 flex flex-col">
                <Gift size={20} className="text-cayor-gold mb-2.5" />
                <h3 className="font-semibold text-sm mb-1">{r.name}</h3>
                <p className="text-xs text-cayor-charcoal/60 dark:text-cayor-sand/60 mb-3 flex-1">{r.description}</p>
                <p className="font-display font-bold text-cayor-blue dark:text-cayor-gold mb-3">{r.points_cost} points</p>
                <button
                  onClick={() => handleRedeem(r)}
                  disabled={!canRedeem || redeeming === r.id}
                  className="btn-outline w-full text-sm disabled:opacity-40"
                >
                  {redeeming === r.id ? <Loader2 size={14} className="animate-spin" /> : null}
                  {!customer ? "Connexion requise" : canRedeem ? "Échanger" : "Points insuffisants"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container-shop pb-14">
        <div className="card p-6 sm:p-8 text-center bg-cayor-goldSoft dark:bg-cayor-gold/10 border-none">
          <h2 className="font-display font-bold text-lg mb-2">🎀 Une attention en plus, à chaque colis</h2>
          <p className="text-sm text-cayor-charcoal/70 dark:text-cayor-sand/70 max-w-xl mx-auto">
            Contrairement aux grandes plateformes, chaque commande CayorShop est préparée avec soin : un mot de
            remerciement personnalisé et un ruban glissés dans votre colis, pour vous montrer que chaque client
            compte vraiment pour nous.
          </p>
        </div>
      </section>
    </div>
  );
}
