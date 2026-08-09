const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");
const { getTier } = require("../utils/loyalty");

const router = express.Router();

router.get("/", requireAdmin, (req, res) => {
  const customers = db
    .prepare(
      `SELECT c.id, c.name, c.email, c.phone, c.address, c.commune, c.loyalty_points, c.loyalty_lifetime_points, c.created_at,
              COUNT(o.id) AS orders_count, COALESCE(SUM(o.total), 0) AS total_spent
       FROM customers c
       LEFT JOIN orders o ON o.customer_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`
    )
    .all();
  res.json(customers.map((c) => ({ ...c, tier: getTier(c.loyalty_lifetime_points).name })));
});

router.get("/:id", requireAdmin, (req, res) => {
  const customer = db
    .prepare("SELECT id, name, email, phone, address, commune, loyalty_points, loyalty_lifetime_points, created_at FROM customers WHERE id = ?")
    .get(req.params.id);
  if (!customer) return res.status(404).json({ message: "Client introuvable." });
  const orders = db
    .prepare("SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC")
    .all(req.params.id);
  res.json({ ...customer, tier: getTier(customer.loyalty_lifetime_points).name, orders });
});

module.exports = router;
