const crypto = require("crypto");
const db = require("../db/database");

// ---------------------------------------------------------------------------
// Paliers du programme de fidélité "Teranga Rewards"
// Basés sur le total de points cumulés à vie (loyalty_lifetime_points)
// ---------------------------------------------------------------------------
const TIERS = [
  {
    key: "decouverte",
    name: "Découverte",
    threshold: 0,
    color: "#7A4B8C",
    perks: ["Gagnez 1 point Teranga tous les 100 FCFA dépensés"],
  },
  {
    key: "complice",
    name: "Complice",
    threshold: 1000,
    color: "#2F4C86",
    perks: ["-5% de frais de livraison", "Accès prioritaire aux ventes flash"],
  },
  {
    key: "ambassadeur",
    name: "Ambassadeur",
    threshold: 3000,
    color: "#E8A33D",
    perks: ["Livraison gratuite dès 30 000 FCFA (au lieu de 50 000)", "Cadeau d'anniversaire chaque année"],
  },
  {
    key: "legende",
    name: "Légende du Cayor",
    threshold: 7000,
    color: "#E0633B",
    perks: ["Livraison toujours gratuite", "Accès en avant-première aux nouveaux produits", "Cadeau surprise à chaque commande"],
  },
];

function getTier(lifetimePoints) {
  let current = TIERS[0];
  for (const tier of TIERS) {
    if (lifetimePoints >= tier.threshold) current = tier;
  }
  const currentIndex = TIERS.findIndex((t) => t.key === current.key);
  const next = TIERS[currentIndex + 1] || null;
  return {
    ...current,
    next: next ? { name: next.name, threshold: next.threshold, pointsRemaining: next.threshold - lifetimePoints } : null,
  };
}

// 1 point Teranga tous les 100 FCFA effectivement payés (hors livraison)
function computePointsForAmount(amount) {
  return Math.max(0, Math.floor(amount / 100));
}

// Crédite les points d'une commande livrée et confirmée (idempotent : ne
// crédite jamais deux fois la même commande)
function creditOrderPoints(orderId) {
  const tx = db.transaction((id) => {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
    if (!order) return null;
    if (order.loyalty_points_credited && order.loyalty_points_credited > 0) return order; // déjà crédité
    if (!order.customer_id) return order; // commande invité : pas de compte à créditer

    const points = order.loyalty_points_earned || computePointsForAmount(order.subtotal - order.discount_amount);
    if (points <= 0) return order;

    db.prepare(
      "UPDATE customers SET loyalty_points = loyalty_points + ?, loyalty_lifetime_points = loyalty_lifetime_points + ? WHERE id = ?"
    ).run(points, points, order.customer_id);

    db.prepare(
      "INSERT INTO loyalty_ledger (customer_id, order_id, points, reason) VALUES (?, ?, ?, ?)"
    ).run(order.customer_id, order.id, points, `Points gagnés — commande ${order.order_number}`);

    db.prepare("UPDATE orders SET loyalty_points_credited = ? WHERE id = ?").run(points, order.id);

    return db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id);
  });
  return tx(orderId);
}

function generateRedemptionCode() {
  return "TRG-" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

// Échange des points contre une récompense du catalogue : génère un code
// unique que le client pourra saisir lors d'une prochaine commande
function redeemReward(customerId, rewardId) {
  const tx = db.transaction(() => {
    const customer = db.prepare("SELECT * FROM customers WHERE id = ?").get(customerId);
    const reward = db.prepare("SELECT * FROM loyalty_rewards WHERE id = ? AND active = 1").get(rewardId);
    if (!customer) throw new Error("Client introuvable.");
    if (!reward) throw new Error("Récompense indisponible.");
    if (customer.loyalty_points < reward.points_cost) {
      throw new Error("Solde de points insuffisant pour cette récompense.");
    }

    const code = generateRedemptionCode();
    db.prepare("UPDATE customers SET loyalty_points = loyalty_points - ? WHERE id = ?").run(
      reward.points_cost,
      customerId
    );
    db.prepare(
      "INSERT INTO loyalty_redemptions (customer_id, reward_id, points_spent, code, status) VALUES (?, ?, ?, ?, 'active')"
    ).run(customerId, rewardId, reward.points_cost, code);
    db.prepare(
      "INSERT INTO loyalty_ledger (customer_id, points, reason) VALUES (?, ?, ?)"
    ).run(customerId, -reward.points_cost, `Échange contre : ${reward.name}`);

    return db.prepare("SELECT * FROM loyalty_redemptions WHERE code = ?").get(code);
  });
  return tx();
}

// Génère un code de confirmation de livraison à 4 chiffres
function generateDeliveryCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

module.exports = { TIERS, getTier, computePointsForAmount, creditOrderPoints, redeemReward, generateDeliveryCode };
