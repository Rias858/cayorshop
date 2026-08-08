const express = require("express");
const db = require("../db/database");
const { requireAdmin, optionalCustomer, requireCustomer } = require("../middleware/auth");

const router = express.Router();

function generateOrderNumber() {
  const date = new Date();
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CYS-${ymd}-${rand}`;
}

const VALID_STATUSES = ["en_attente", "confirmee", "expediee", "livree", "annulee"];

// ---------------------------------------------------------------------------
// POST /api/orders - créer une commande (checkout)
// ---------------------------------------------------------------------------
router.post("/", optionalCustomer, (req, res) => {
  const {
    items, // [{ product_id, quantity }]
    customer_name,
    customer_phone,
    customer_email,
    delivery_address,
    commune,
    payment_method,
    notes,
  } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Le panier est vide." });
  }
  if (!customer_name || !customer_phone || !delivery_address || !commune) {
    return res.status(400).json({ message: "Veuillez renseigner vos informations de livraison." });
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

    const deliveryFee = subtotal >= freeThreshold ? 0 : baseDeliveryFee;
    const total = subtotal + deliveryFee;
    const orderNumber = generateOrderNumber();

    const orderInfo = db
      .prepare(
        `INSERT INTO orders
          (order_number, customer_id, customer_name, customer_phone, customer_email,
           delivery_address, commune, payment_method, payment_status, status, subtotal, delivery_fee, total, notes)
         VALUES (@order_number, @customer_id, @customer_name, @customer_phone, @customer_email,
           @delivery_address, @commune, @payment_method, @payment_status, 'en_attente', @subtotal, @delivery_fee, @total, @notes)`
      )
      .run({
        order_number: orderNumber,
        customer_id: req.customer ? req.customer.id : null,
        customer_name,
        customer_phone,
        customer_email: customer_email || null,
        delivery_address,
        commune,
        payment_method: payment_method || "cod",
        payment_status: payment_method === "cod" ? "en_attente" : "en_attente_confirmation",
        subtotal,
        delivery_fee: deliveryFee,
        total,
        notes: notes || null,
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

    return { orderId, orderNumber, subtotal, deliveryFee, total };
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
  const order = db.prepare("SELECT * FROM orders WHERE order_number = ?").get(req.params.orderNumber);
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
    where.push("status = @status");
    params.status = status;
  }
  if (search) {
    where.push("(order_number LIKE @search OR customer_name LIKE @search OR customer_phone LIKE @search)");
    params.search = `%${search}%`;
  }
  const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const orders = db.prepare(`SELECT * FROM orders ${whereClause} ORDER BY created_at DESC`).all(params);
  res.json(orders);
});

router.get("/:id", requireAdmin, (req, res) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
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

  // Si la commande est annulée, on restitue le stock
  if (status === "annulee" && order.status !== "annulee") {
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
    const restock = db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?");
    items.forEach((it) => {
      if (it.product_id) restock.run(it.quantity, it.product_id);
    });
  }

  db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(
    status,
    req.params.id
  );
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

module.exports = router;
