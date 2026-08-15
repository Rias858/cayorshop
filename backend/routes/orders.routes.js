const express = require("express");
const db = require("../db/database");
const { requireAdmin, optionalCustomer, requireCustomer } = require("../middleware/auth");
const { orderLimiter, sanitizeText } = require("../middleware/security");
const { computePointsForAmount, creditOrderPoints, generateDeliveryCode } = require("../utils/loyalty");
const { computeProcessingInfo } = require("../utils/hours");

const router = express.Router();

function generateOrderNumber() {
  const date = new Date();
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CYS-${ymd}-${rand}`;
}

const VALID_STATUSES = ["en_attente", "confirmee", "expediee", "livree", "annulee"];
const VALID_PAYMENT_METHODS = ["wave", "orange_money"];

// ---------------------------------------------------------------------------
// POST /api/orders - créer une commande (checkout)
// ---------------------------------------------------------------------------
router.post("/", orderLimiter, optionalCustomer, (req, res) => {
  const {
    items, // [{ product_id, quantity }]
    payment_method,
    delivery_lat,
    delivery_lng,
    loyalty_code,
  } = req.body;

  const customer_name = sanitizeText(req.body.customer_name, 100);
  const customer_phone = sanitizeText(req.body.customer_phone, 30);
  const customer_email = req.body.customer_email ? sanitizeText(req.body.customer_email, 150) : null;
  const delivery_address = sanitizeText(req.body.delivery_address, 255);
  const commune = sanitizeText(req.body.commune, 100);
  const notes = req.body.notes ? sanitizeText(req.body.notes, 500) : null;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Le panier est vide." });
  }
  if (!customer_name || !customer_phone || !delivery_address || !commune) {
    return res.status(400).json({ message: "Veuillez renseigner vos informations de livraison." });
  }
  if (!VALID_PAYMENT_METHODS.includes(payment_method)) {
    return res.status(400).json({ message: "Mode de paiement invalide. Choisissez Wave ou Orange Money." });
  }

  const settingsRows = db.prepare("SELECT key, value FROM settings").all();
  const settings = Object.fromEntries(settingsRows.map((s) => [s.key, s.value]));
  const isThies = commune.toLowerCase().includes("thi");
  const baseDeliveryFee = isThies
    ? Number(settings.delivery_fee_thies || 1000)
    : Number(settings.delivery_fee_other || 2500);
  const freeThreshold = Number(settings.free_delivery_threshold || 50000);

  const tx = db.transaction(() => {
    let subtotal = 0;
    const resolvedItems = [];

    for (const it of items) {
      const product = db.prepare("SELECT * FROM products WHERE id = ?").get(it.product_id);
      if (!product) throw new Error(`Produit introuvable (id ${it.product_id}).`);
      if (product.stock < it.quantity) {
        throw new Error(`Stock insuffisant pour "${product.name}" (disponible : ${product.stock}).`);
      }
      subtotal += product.price * it.quantity;
      resolvedItems.push({ product, quantity: it.quantity });
    }

    let deliveryFee = subtotal >= freeThreshold ? 0 : baseDeliveryFee;
    let discountAmount = 0;
    let redemption = null;

    // Application d'un code de fidélité Teranga Rewards (optionnel)
    if (loyalty_code && req.customer) {
      redemption = db
        .prepare(
          `SELECT r.*, lr.type, lr.value, lr.name AS reward_name FROM loyalty_redemptions r
           JOIN loyalty_rewards lr ON lr.id = r.reward_id
           WHERE r.code = ? AND r.customer_id = ? AND r.status = 'active'`
        )
        .get(loyalty_code.trim().toUpperCase(), req.customer.id);

      if (!redemption) {
        throw new Error("Code de fidélité invalide, déjà utilisé ou expiré.");
      }
      if (redemption.type === "reduction") {
        discountAmount = Math.min(Number(redemption.value) || 0, subtotal);
      } else if (redemption.type === "livraison_gratuite") {
        deliveryFee = 0;
      }
      // type 'cadeau' : aucun effet financier, ajouté aux notes ci-dessous
    }

    const total = Math.max(0, subtotal + deliveryFee - discountAmount);
    const orderNumber = generateOrderNumber();
    const confirmationCode = generateDeliveryCode();
    const pointsEarned = computePointsForAmount(subtotal - discountAmount);
    const { placedAfterHours, expectedProcessingAt } = computeProcessingInfo(settings);

    let finalNotes = notes || "";
    if (redemption?.type === "cadeau") {
      finalNotes = `[Récompense fidélité à inclure : ${redemption.reward_name}] ${finalNotes}`.trim();
    }

    const orderInfo = db
      .prepare(
        `INSERT INTO orders
          (order_number, customer_id, customer_name, customer_phone, customer_email,
           delivery_address, commune, delivery_lat, delivery_lng, payment_method, payment_status, status,
           subtotal, delivery_fee, discount_amount, loyalty_redemption_id, total, notes,
           delivery_confirmation_code, loyalty_points_earned, placed_after_hours, expected_processing_at)
         VALUES (@order_number, @customer_id, @customer_name, @customer_phone, @customer_email,
           @delivery_address, @commune, @delivery_lat, @delivery_lng, @payment_method, 'en_attente_paiement', 'en_attente',
           @subtotal, @delivery_fee, @discount_amount, @loyalty_redemption_id, @total, @notes,
           @delivery_confirmation_code, @loyalty_points_earned, @placed_after_hours, @expected_processing_at)`
      )
      .run({
        order_number: orderNumber,
        customer_id: req.customer ? req.customer.id : null,
        customer_name,
        customer_phone,
        customer_email,
        delivery_address,
        commune,
        delivery_lat: typeof delivery_lat === "number" ? delivery_lat : null,
        delivery_lng: typeof delivery_lng === "number" ? delivery_lng : null,
        payment_method,
        subtotal,
        delivery_fee: deliveryFee,
        discount_amount: discountAmount,
        loyalty_redemption_id: redemption ? redemption.id : null,
        total,
        notes: finalNotes || null,
        delivery_confirmation_code: confirmationCode,
        loyalty_points_earned: pointsEarned,
        placed_after_hours: placedAfterHours ? 1 : 0,
        expected_processing_at: expectedProcessingAt,
      });

    const orderId = orderInfo.lastInsertRowid;
    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, image)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const decrementStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

    for (const { product, quantity } of resolvedItems) {
      insertItem.run(orderId, product.id, product.name, product.price, quantity, product.image);
      decrementStock.run(quantity, product.id);
    }

    if (redemption) {
      db.prepare("UPDATE loyalty_redemptions SET status = 'utilise', used_at = datetime('now') WHERE id = ?").run(
        redemption.id
      );
    }

    return { orderId };
  });

  try {
    const result = tx();
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(result.orderId);
    const orderItems = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(result.orderId);
    res.status(201).json({ ...order, items: orderItems });
  } catch (err) {
    res.status(400).json({ message: err.message || "Impossible de finaliser la commande." });
  }
});

// GET /api/orders/track/:orderNumber - suivi public par numéro de commande
router.get("/track/:orderNumber", (req, res) => {
  const order = db
    .prepare(
      `SELECT o.*, d.name AS deliverer_name, d.phone AS deliverer_phone, d.whatsapp AS deliverer_whatsapp, d.vehicle AS deliverer_vehicle
       FROM orders o LEFT JOIN deliverers d ON d.id = o.deliverer_id
       WHERE o.order_number = ?`
    )
    .get(req.params.orderNumber);
  if (!order) return res.status(404).json({ message: "Commande introuvable." });
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  res.json({ ...order, items });
});

// GET /api/orders/mine - commandes du client connecté
router.get("/mine", requireCustomer, (req, res) => {
  const orders = db
    .prepare("SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC")
    .all(req.customer.id);
  const withItems = orders.map((o) => ({
    ...o,
    items: db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(o.id),
  }));
  res.json(withItems);
});

// ---------------------------------------------------------------------------
// ADMIN
// ---------------------------------------------------------------------------
router.get("/", requireAdmin, (req, res) => {
  const { status = "", search = "" } = req.query;
  const where = [];
  const params = {};
  if (status) {
    where.push("o.status = @status");
    params.status = status;
  }
  if (search) {
    where.push("(o.order_number LIKE @search OR o.customer_name LIKE @search OR o.customer_phone LIKE @search)");
    params.search = `%${search}%`;
  }
  const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orders = db
    .prepare(
      `SELECT o.*, d.name AS deliverer_name, d.phone AS deliverer_phone
       FROM orders o LEFT JOIN deliverers d ON d.id = o.deliverer_id
       ${whereClause} ORDER BY o.created_at DESC`
    )
    .all(params);
  res.json(orders);
});

router.get("/:id", requireAdmin, (req, res) => {
  const order = db
    .prepare(
      `SELECT o.*, d.name AS deliverer_name, d.phone AS deliverer_phone, d.whatsapp AS deliverer_whatsapp, d.vehicle AS deliverer_vehicle
       FROM orders o LEFT JOIN deliverers d ON d.id = o.deliverer_id
       WHERE o.id = ?`
    )
    .get(req.params.id);
  if (!order) return res.status(404).json({ message: "Commande introuvable." });
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
  res.json({ ...order, items });
});

router.put("/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Statut invalide." });
  }

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) return res.status(404).json({ message: "Commande introuvable." });

  // Si la commande est annulée, on restitue le stock et le code fidélité éventuel
  if (status === "annulee" && order.status !== "annulee") {
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
    const restock = db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?");
    items.forEach((it) => {
      if (it.product_id) restock.run(it.quantity, it.product_id);
    });
    if (order.loyalty_redemption_id) {
      db.prepare("UPDATE loyalty_redemptions SET status = 'active', used_at = NULL WHERE id = ?").run(
        order.loyalty_redemption_id
      );
    }
  }

  db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
    status,
    req.params.id
  );

  // Crédite les points de fidélité dès que la commande passe "livrée"
  if (status === "livree") {
    creditOrderPoints(order.id);
  }

  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  res.json(updated);
});

router.put("/:id/payment-status", requireAdmin, (req, res) => {
  const { payment_status } = req.body;
  db.prepare("UPDATE orders SET payment_status = ?, updated_at = datetime('now') WHERE id = ?").run(
    payment_status,
    req.params.id
  );
  const updated = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  res.json(updated);
});

// Assigner un livreur à une commande
router.put("/:id/assign-deliverer", requireAdmin, (req, res) => {
  const { deliverer_id } = req.body;
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!order) return res.status(404).json({ message: "Commande introuvable." });

  if (deliverer_id) {
    const deliverer = db.prepare("SELECT * FROM deliverers WHERE id = ?").get(deliverer_id);
    if (!deliverer) return res.status(404).json({ message: "Livreur introuvable." });
  }

  db.prepare(
    "UPDATE orders SET deliverer_id = ?, deliverer_assigned_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
  ).run(deliverer_id || null, req.params.id);

  // Si la commande était juste confirmée, on la fait passer à "expédiée"
  if (deliverer_id && order.status === "confirmee") {
    db.prepare("UPDATE orders SET status = 'expediee' WHERE id = ?").run(req.params.id);
  }

  const updated = db
    .prepare(
      `SELECT o.*, d.name AS deliverer_name, d.phone AS deliverer_phone, d.whatsapp AS deliverer_whatsapp
       FROM orders o LEFT JOIN deliverers d ON d.id = o.deliverer_id WHERE o.id = ?`
    )
    .get(req.params.id);
  res.json(updated);
});

module.exports = router;
