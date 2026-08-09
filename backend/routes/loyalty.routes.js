const express = require("express");
const db = require("../db/database");
const { requireAdmin, requireCustomer } = require("../middleware/auth");
const { getTier, redeemReward, TIERS } = require("../utils/loyalty");
const { sanitizeText } = require("../middleware/security");

const router = express.Router();

// Catalogue des récompenses actives (public)
router.get("/rewards", (req, res) => {
  const rewards = db.prepare("SELECT * FROM loyalty_rewards WHERE active = 1 ORDER BY points_cost ASC").all();
  res.json(rewards);
});

// Barème des paliers (public — affiché sur une page "Programme de fidélité")
router.get("/tiers", (req, res) => {
  res.json(TIERS);
});

// Mon profil de fidélité (client connecté)
router.get("/me", requireCustomer, (req, res) => {
  const customer = db
    .prepare("SELECT loyalty_points, loyalty_lifetime_points FROM customers WHERE id = ?")
    .get(req.customer.id);
  const tier = getTier(customer.loyalty_lifetime_points);
  const ledger = db
    .prepare("SELECT * FROM loyalty_ledger WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20")
    .all(req.customer.id);
  const redemptions = db
    .prepare(
      `SELECT r.*, lr.name AS reward_name, lr.type, lr.value FROM loyalty_redemptions r
       JOIN loyalty_rewards lr ON lr.id = r.reward_id
       WHERE r.customer_id = ? ORDER BY r.created_at DESC`
    )
    .all(req.customer.id);
  res.json({ ...customer, tier, ledger, redemptions });
});

// Échanger des points contre une récompense
router.post("/redeem", requireCustomer, (req, res) => {
  const { reward_id } = req.body;
  if (!reward_id) return res.status(400).json({ message: "Récompense manquante." });
  try {
    const redemption = redeemReward(req.customer.id, reward_id);
    res.status(201).json(redemption);
  } catch (err) {
    res.status(400).json({ message: err.message || "Échange impossible." });
  }
});

// ---------------------------------------------------------------------------
// ADMIN — gestion du catalogue de récompenses
// ---------------------------------------------------------------------------
router.get("/admin/rewards", requireAdmin, (req, res) => {
  res.json(db.prepare("SELECT * FROM loyalty_rewards ORDER BY points_cost ASC").all());
});

router.post("/admin/rewards", requireAdmin, (req, res) => {
  const name = sanitizeText(req.body.name, 150);
  const description = sanitizeText(req.body.description, 500);
  const { points_cost, type, value } = req.body;
  if (!name || !points_cost || !type) {
    return res.status(400).json({ message: "Nom, coût en points et type sont requis." });
  }
  const info = db
    .prepare("INSERT INTO loyalty_rewards (name, description, points_cost, type, value) VALUES (?, ?, ?, ?, ?)")
    .run(name, description || null, Number(points_cost), type, value || null);
  res.status(201).json(db.prepare("SELECT * FROM loyalty_rewards WHERE id = ?").get(info.lastInsertRowid));
});

router.put("/admin/rewards/:id", requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM loyalty_rewards WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "Récompense introuvable." });
  const name = req.body.name ? sanitizeText(req.body.name, 150) : existing.name;
  const description = req.body.description !== undefined ? sanitizeText(req.body.description, 500) : existing.description;
  const points_cost = req.body.points_cost !== undefined ? Number(req.body.points_cost) : existing.points_cost;
  const type = req.body.type || existing.type;
  const value = req.body.value !== undefined ? req.body.value : existing.value;
  const active = req.body.active !== undefined ? (req.body.active ? 1 : 0) : existing.active;

  db.prepare(
    "UPDATE loyalty_rewards SET name=?, description=?, points_cost=?, type=?, value=?, active=? WHERE id=?"
  ).run(name, description, points_cost, type, value, active, req.params.id);
  res.json(db.prepare("SELECT * FROM loyalty_rewards WHERE id = ?").get(req.params.id));
});

router.delete("/admin/rewards/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM loyalty_rewards WHERE id = ?").run(req.params.id);
  res.json({ message: "Récompense supprimée." });
});

// Historique global des échanges (admin)
router.get("/admin/redemptions", requireAdmin, (req, res) => {
  const redemptions = db
    .prepare(
      `SELECT r.*, c.name AS customer_name, c.phone AS customer_phone, lr.name AS reward_name, lr.type
       FROM loyalty_redemptions r
       JOIN customers c ON c.id = r.customer_id
       JOIN loyalty_rewards lr ON lr.id = r.reward_id
       ORDER BY r.created_at DESC`
    )
    .all();
  res.json(redemptions);
});

// Meilleurs clients fidèles (admin)
router.get("/admin/top-customers", requireAdmin, (req, res) => {
  const customers = db
    .prepare(
      `SELECT id, name, email, phone, loyalty_points, loyalty_lifetime_points
       FROM customers ORDER BY loyalty_lifetime_points DESC LIMIT 10`
    )
    .all();
  res.json(customers.map((c) => ({ ...c, tier: getTier(c.loyalty_lifetime_points).name })));
});

module.exports = router;
