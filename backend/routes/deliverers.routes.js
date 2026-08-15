const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/database");
const { requireAdmin, requireDeliverer } = require("../middleware/auth");
const { creditOrderPoints } = require("../utils/loyalty");
const { sanitizeText } = require("../middleware/security");

const router = express.Router();

// ---------------------------------------------------------------------------
// ADMIN — gestion de l'équipe de livraison
// ---------------------------------------------------------------------------
router.get("/", requireAdmin, (req, res) => {
  const deliverers = db
    .prepare(
      `SELECT d.id, d.name, d.phone, d.whatsapp, d.vehicle, d.status, d.last_lat, d.last_lng, d.last_location_at, d.created_at,
              COUNT(o.id) FILTER (WHERE o.status IN ('expediee')) AS active_deliveries,
              COUNT(o.id) FILTER (WHERE o.status = 'livree') AS completed_deliveries
       FROM deliverers d
       LEFT JOIN orders o ON o.deliverer_id = d.id
       GROUP BY d.id
       ORDER BY d.created_at DESC`
    )
    .all();
  res.json(deliverers);
});

router.post("/", requireAdmin, (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  const phone = sanitizeText(req.body.phone, 30);
  const whatsapp = sanitizeText(req.body.whatsapp, 30) || null;
  const vehicle = req.body.vehicle || "moto";
  const { password } = req.body;

  if (!name || !phone || !password) {
    return res.status(400).json({ message: "Nom, téléphone et mot de passe sont requis." });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères." });
  }
  const existing = db.prepare("SELECT id FROM deliverers WHERE phone = ?").get(phone);
  if (existing) return res.status(409).json({ message: "Un livreur existe déjà avec ce numéro." });

  const hashed = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO deliverers (name, phone, whatsapp, password, vehicle) VALUES (?, ?, ?, ?, ?)")
    .run(name, phone, whatsapp, hashed, vehicle);
  const deliverer = db
    .prepare("SELECT id, name, phone, whatsapp, vehicle, status, created_at FROM deliverers WHERE id = ?")
    .get(info.lastInsertRowid);
  res.status(201).json(deliverer);
});

router.put("/:id", requireAdmin, (req, res) => {
  const existing = db.prepare("SELECT * FROM deliverers WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "Livreur introuvable." });

  const name = req.body.name ? sanitizeText(req.body.name, 100) : existing.name;
  const phone = req.body.phone ? sanitizeText(req.body.phone, 30) : existing.phone;
  const whatsapp = req.body.whatsapp !== undefined ? sanitizeText(req.body.whatsapp, 30) : existing.whatsapp;
  const vehicle = req.body.vehicle || existing.vehicle;
  const status = req.body.status || existing.status;

  db.prepare("UPDATE deliverers SET name=?, phone=?, whatsapp=?, vehicle=?, status=? WHERE id=?").run(
    name,
    phone,
    whatsapp,
    vehicle,
    status,
    req.params.id
  );

  if (req.body.password) {
    if (req.body.password.length < 6) {
      return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères." });
    }
    db.prepare("UPDATE deliverers SET password = ? WHERE id = ?").run(
      bcrypt.hashSync(req.body.password, 10),
      req.params.id
    );
  }

  const deliverer = db
    .prepare("SELECT id, name, phone, whatsapp, vehicle, status, last_lat, last_lng, last_location_at FROM deliverers WHERE id = ?")
    .get(req.params.id);
  res.json(deliverer);
});

router.delete("/:id", requireAdmin, (req, res) => {
  const activeOrders = db
    .prepare("SELECT COUNT(*) AS n FROM orders WHERE deliverer_id = ? AND status = 'expediee'")
    .get(req.params.id);
  if (activeOrders.n > 0) {
    return res.status(400).json({ message: "Ce livreur a des livraisons en cours. Réassignez-les avant suppression." });
  }
  db.prepare("DELETE FROM deliverers WHERE id = ?").run(req.params.id);
  res.json({ message: "Livreur supprimé." });
});

// ---------------------------------------------------------------------------
// PORTAIL LIVREUR (mobile web)
// ---------------------------------------------------------------------------

// Hub des livraisons disponibles : toute commande confirmée mais pas encore
// assignée à un livreur est visible par TOUS les livreurs actifs, qui
// peuvent la "réserver" (premier arrivé, premier servi).
router.get("/me/hub", requireDeliverer, (req, res) => {
  const orders = db
    .prepare(
      `SELECT * FROM orders WHERE status = 'confirmee' AND deliverer_id IS NULL
       ORDER BY created_at ASC LIMIT 40`
    )
    .all();
  const withItems = orders.map((o) => ({
    ...o,
    items: db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(o.id),
  }));
  res.json(withItems);
});

// Réservation d'une commande disponible dans le hub. L'opération est
// atomique : la mise à jour ne réussit QUE si aucun autre livreur n'a déjà
// pris la commande entre-temps (deliverer_id IS NULL au moment précis de
// l'écriture). En cas de conflit, un code 409 est renvoyé pour que
// l'interface puisse afficher un message clair et rafraîchir la liste.
router.put("/me/orders/:id/claim", requireDeliverer, (req, res) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) return res.status(404).json({ message: "Commande introuvable." });
  if (order.status !== "confirmee" || order.deliverer_id !== null) {
    return res.status(409).json({ message: "Cette commande a déjà été prise en charge par un autre livreur." });
  }

  const result = db
    .prepare(
      `UPDATE orders SET deliverer_id = ?, deliverer_assigned_at = datetime('now'),
        status = 'expediee', updated_at = datetime('now')
       WHERE id = ? AND deliverer_id IS NULL AND status = 'confirmee'`
    )
    .run(req.deliverer.id, req.params.id);

  if (result.changes === 0) {
    return res.status(409).json({ message: "Cette commande a déjà été prise en charge par un autre livreur." });
  }

  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  res.json(updated);
});

// Commandes qui me sont assignées et en cours de livraison
router.get("/me/deliveries", requireDeliverer, (req, res) => {
  const orders = db
    .prepare(
      `SELECT * FROM orders WHERE deliverer_id = ? AND status IN ('expediee', 'livree')
       ORDER BY CASE status WHEN 'expediee' THEN 0 ELSE 1 END, deliverer_assigned_at DESC
       LIMIT 40`
    )
    .all(req.deliverer.id);
  const withItems = orders.map((o) => ({
    ...o,
    items: db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(o.id),
  }));
  res.json(withItems);
});

// Partage ponctuel de la position actuelle du livreur (pas de tracking continu)
router.put("/me/location", requireDeliverer, (req, res) => {
  const { lat, lng } = req.body;
  if (typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ message: "Coordonnées GPS invalides." });
  }
  db.prepare("UPDATE deliverers SET last_lat = ?, last_lng = ?, last_location_at = datetime('now') WHERE id = ?").run(
    lat,
    lng,
    req.deliverer.id
  );
  res.json({ message: "Position mise à jour." });
});

// Confirmation de livraison via le code communiqué par le client
router.put("/me/orders/:id/confirm", requireDeliverer, (req, res) => {
  const { code } = req.body;
  const order = db.prepare("SELECT * FROM orders WHERE id = ? AND deliverer_id = ?").get(req.params.id, req.deliverer.id);
  if (!order) return res.status(404).json({ message: "Commande introuvable ou non assignée." });
  if (order.status === "livree") return res.status(400).json({ message: "Cette commande est déjà marquée comme livrée." });
  if (!code || code.trim() !== order.delivery_confirmation_code) {
    return res.status(400).json({ message: "Code de confirmation incorrect. Demandez-le au client." });
  }

  db.prepare(
    "UPDATE orders SET status = 'livree', customer_confirmed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
  ).run(order.id);
  creditOrderPoints(order.id);

  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(order.id);
  res.json(updated);
});

// ---------------------------------------------------------------------------
// CLASSEMENT DES LIVREURS — encourage la performance (semaine / mois / tout)
// ---------------------------------------------------------------------------
function buildLeaderboard(period) {
  const windowClause =
    period === "week" ? "AND o.customer_confirmed_at >= datetime('now', '-7 days')"
    : period === "month" ? "AND o.customer_confirmed_at >= datetime('now', '-30 days')"
    : "";
  return db
    .prepare(
      `SELECT d.id, d.name, d.phone, d.vehicle, COUNT(o.id) AS deliveries_count
       FROM deliverers d
       LEFT JOIN orders o ON o.deliverer_id = d.id AND o.status = 'livree' ${windowClause}
       GROUP BY d.id
       ORDER BY deliveries_count DESC, d.name ASC
       LIMIT 20`
    )
    .all();
}

// Accessible aux livreurs (pour se situer et se motiver)
router.get("/me/leaderboard", requireDeliverer, (req, res) => {
  const period = ["week", "month", "all"].includes(req.query.period) ? req.query.period : "week";
  res.json({ period, ranking: buildLeaderboard(period) });
});

// Accessible à l'admin (vue de pilotage de l'équipe)
router.get("/admin/leaderboard", requireAdmin, (req, res) => {
  const period = ["week", "month", "all"].includes(req.query.period) ? req.query.period : "week";
  res.json({ period, ranking: buildLeaderboard(period) });
});

module.exports = router;
