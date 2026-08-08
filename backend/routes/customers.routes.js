const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAdmin, (req, res) => {
  const customers = db
    .prepare(
      `SELECT c.id, c.name, c.email, c.phone, c.address, c.commune, c.created_at,
              COUNT(o.id) AS orders_count, COALESCE(SUM(o.total), 0) AS total_spent
       FROM customers c
       LEFT JOIN orders o ON o.customer_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`
    )
    .all();
  res.json(customers);
});

router.get("/:id", requireAdmin, (req, res) => {
  const customer = db
    .prepare("SELECT id, name, email, phone, address, commune, created_at FROM customers WHERE id = ?")
    .get(req.params.id);
  if (!customer) return res.status(404).json({ message: "Client introuvable." });
  const orders = db
    .prepare("SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC")
    .all(req.params.id);
  res.json({ ...customer, orders });
});

module.exports = router;
