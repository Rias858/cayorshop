const express = require("express");
const db = require("../db/database");
const { requireAdmin, requireCustomer } = require("../middleware/auth");
const { writeLimiter, sanitizeText } = require("../middleware/security");

const router = express.Router();

// Avis approuvés d'un produit (public)
router.get("/product/:productId", (req, res) => {
  const reviews = db
    .prepare(
      `SELECT id, customer_name, rating, comment, created_at FROM reviews
       WHERE product_id = ? AND status = 'approuve' ORDER BY created_at DESC`
    )
    .all(req.params.productId);
  const agg = db
    .prepare(
      `SELECT ROUND(AVG(rating), 1) AS average, COUNT(*) AS total FROM reviews
       WHERE product_id = ? AND status = 'approuve'`
    )
    .get(req.params.productId);
  res.json({ reviews, average: agg.average || 0, total: agg.total || 0 });
});

// Déposer un avis (client connecté uniquement)
router.post("/", writeLimiter, requireCustomer, (req, res) => {
  const { product_id, rating } = req.body;
  const comment = sanitizeText(req.body.comment, 1000);
  const ratingNum = Number(rating);

  if (!product_id || !ratingNum || ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({ message: "Merci de renseigner une note entre 1 et 5." });
  }
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(product_id);
  if (!product) return res.status(404).json({ message: "Produit introuvable." });

  const already = db
    .prepare("SELECT id FROM reviews WHERE product_id = ? AND customer_id = ?")
    .get(product_id, req.customer.id);
  if (already) {
    return res.status(409).json({ message: "Vous avez déjà laissé un avis pour ce produit." });
  }

  const customer = db.prepare("SELECT name FROM customers WHERE id = ?").get(req.customer.id);
  const info = db
    .prepare(
      "INSERT INTO reviews (product_id, customer_id, customer_name, rating, comment, status) VALUES (?, ?, ?, ?, ?, 'en_attente')"
    )
    .run(product_id, req.customer.id, customer.name, ratingNum, comment || null);

  res.status(201).json({
    id: info.lastInsertRowid,
    message: "Merci pour votre avis ! Il sera visible après validation par notre équipe.",
  });
});

// ---------------------------------------------------------------------------
// ADMIN — modération des avis
// ---------------------------------------------------------------------------
router.get("/admin/all", requireAdmin, (req, res) => {
  const { status = "" } = req.query;
  const where = status ? "WHERE r.status = ?" : "";
  const params = status ? [status] : [];
  const reviews = db
    .prepare(
      `SELECT r.*, p.name AS product_name, p.image AS product_image, p.slug AS product_slug
       FROM reviews r JOIN products p ON p.id = r.product_id
       ${where} ORDER BY r.created_at DESC`
    )
    .all(...params);
  res.json(reviews);
});

router.put("/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!["en_attente", "approuve", "rejete"].includes(status)) {
    return res.status(400).json({ message: "Statut invalide." });
  }
  db.prepare("UPDATE reviews SET status = ? WHERE id = ?").run(status, req.params.id);
  const review = db.prepare("SELECT * FROM reviews WHERE id = ?").get(req.params.id);
  res.json(review);
});

router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM reviews WHERE id = ?").run(req.params.id);
  res.json({ message: "Avis supprimé." });
});

module.exports = router;
