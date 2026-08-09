const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/stats", requireAdmin, (req, res) => {
  const totalRevenue = db
    .prepare("SELECT COALESCE(SUM(total), 0) AS v FROM orders WHERE status != 'annulee'")
    .get().v;
  const totalOrders = db.prepare("SELECT COUNT(*) AS v FROM orders").get().v;
  const pendingOrders = db.prepare("SELECT COUNT(*) AS v FROM orders WHERE status = 'en_attente'").get().v;
  const totalProducts = db.prepare("SELECT COUNT(*) AS v FROM products WHERE status = 'active'").get().v;
  const totalCustomers = db.prepare("SELECT COUNT(*) AS v FROM customers").get().v;
  const lowStock = db
    .prepare("SELECT id, name, stock, image FROM products WHERE stock <= 5 AND status = 'active' ORDER BY stock ASC LIMIT 6")
    .all();

  const salesByDay = db
    .prepare(
      `SELECT date(created_at) AS day, COALESCE(SUM(total), 0) AS revenue, COUNT(*) AS orders
       FROM orders
       WHERE created_at >= datetime('now', '-13 days') AND status != 'annulee'
       GROUP BY date(created_at)
       ORDER BY day ASC`
    )
    .all();

  const ordersByStatus = db
    .prepare("SELECT status, COUNT(*) AS count FROM orders GROUP BY status")
    .all();

  const topProducts = db
    .prepare(
      `SELECT oi.product_name AS name, SUM(oi.quantity) AS total_sold, SUM(oi.quantity * oi.unit_price) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'annulee'
       GROUP BY oi.product_name
       ORDER BY total_sold DESC
       LIMIT 5`
    )
    .all();

  const recentOrders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 5").all();

  const pendingReviews = db.prepare("SELECT COUNT(*) AS v FROM reviews WHERE status = 'en_attente'").get().v;
  const newMessages = db.prepare("SELECT COUNT(*) AS v FROM contact_messages WHERE status = 'nouveau'").get().v;
  const activeDeliverers = db.prepare("SELECT COUNT(*) AS v FROM deliverers WHERE status = 'actif'").get().v;
  const unassignedShipped = db
    .prepare("SELECT COUNT(*) AS v FROM orders WHERE status = 'confirmee' AND deliverer_id IS NULL")
    .get().v;

  res.json({
    totalRevenue,
    totalOrders,
    pendingOrders,
    totalProducts,
    totalCustomers,
    lowStock,
    salesByDay,
    ordersByStatus,
    topProducts,
    recentOrders,
    pendingReviews,
    newMessages,
    activeDeliverers,
    unassignedShipped,
  });
});

module.exports = router;
