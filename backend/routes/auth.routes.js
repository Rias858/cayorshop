const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/database");
const { requireCustomer } = require("../middleware/auth");
const {
  loginLimiter,
  writeLimiter,
  isAccountLocked,
  registerFailedAttempt,
  resetFailedAttempts,
  logAuthAttempt,
  sanitizeText,
} = require("../middleware/security");

const router = express.Router();

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
}

// ---------------------------------------------------------------------------
// ADMIN
// ---------------------------------------------------------------------------
router.post("/admin/login", loginLimiter, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis." });
  }
  const admin = db.prepare("SELECT * FROM admins WHERE email = ?").get(email.toLowerCase().trim());

  if (admin && isAccountLocked("admins", admin)) {
    logAuthAttempt("admin", email, req.ip, false);
    return res.status(423).json({ message: "Compte temporairement verrouillé suite à plusieurs échecs. Réessayez dans 15 minutes." });
  }

  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    if (admin) registerFailedAttempt("admins", admin.id);
    logAuthAttempt("admin", email, req.ip, false);
    return res.status(401).json({ message: "Identifiants incorrects." });
  }

  resetFailedAttempts("admins", admin.id);
  logAuthAttempt("admin", email, req.ip, true);
  const token = signToken({ id: admin.id, role: "admin", name: admin.name, email: admin.email });
  res.json({
    token,
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
  });
});

// ---------------------------------------------------------------------------
// LIVREURS
// ---------------------------------------------------------------------------
router.post("/deliverer/login", loginLimiter, (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) {
    return res.status(400).json({ message: "Téléphone et mot de passe requis." });
  }
  const deliverer = db.prepare("SELECT * FROM deliverers WHERE phone = ?").get(phone.trim());

  if (deliverer && isAccountLocked("deliverers", deliverer)) {
    logAuthAttempt("deliverer", phone, req.ip, false);
    return res.status(423).json({ message: "Compte temporairement verrouillé. Réessayez dans 15 minutes." });
  }

  if (!deliverer || deliverer.status !== "actif" || !bcrypt.compareSync(password, deliverer.password)) {
    if (deliverer) registerFailedAttempt("deliverers", deliverer.id);
    logAuthAttempt("deliverer", phone, req.ip, false);
    return res.status(401).json({ message: "Identifiants incorrects ou compte désactivé." });
  }

  resetFailedAttempts("deliverers", deliverer.id);
  logAuthAttempt("deliverer", phone, req.ip, true);
  const token = signToken({ id: deliverer.id, role: "deliverer", name: deliverer.name, phone: deliverer.phone });
  res.json({
    token,
    deliverer: { id: deliverer.id, name: deliverer.name, phone: deliverer.phone, vehicle: deliverer.vehicle },
  });
});

// ---------------------------------------------------------------------------
// CLIENTS - inscription
// ---------------------------------------------------------------------------
router.post("/register", writeLimiter, (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  const email = (req.body.email || "").toLowerCase().trim();
  const phone = sanitizeText(req.body.phone, 30);
  const { password } = req.body;
  const address = sanitizeText(req.body.address, 255);
  const commune = sanitizeText(req.body.commune, 100);

  if (!name || !email || !password || !phone) {
    return res.status(400).json({ message: "Nom, email, téléphone et mot de passe sont requis." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Adresse email invalide." });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères." });
  }
  const existing = db.prepare("SELECT id FROM customers WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ message: "Un compte existe déjà avec cet email." });
  }
  const hashed = bcrypt.hashSync(password, 10);
  const info = db
    .prepare(
      "INSERT INTO customers (name, email, phone, password, address, commune) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(name, email, phone, hashed, address || null, commune || null);

  const customer = db
    .prepare("SELECT id, name, email, phone, address, commune, loyalty_points, loyalty_lifetime_points FROM customers WHERE id = ?")
    .get(info.lastInsertRowid);
  const token = signToken({ id: customer.id, role: "customer", name: customer.name, email: customer.email });
  res.status(201).json({ token, customer });
});

// ---------------------------------------------------------------------------
// CLIENTS - connexion
// ---------------------------------------------------------------------------
router.post("/login", loginLimiter, (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis." });
  }
  const customer = db.prepare("SELECT * FROM customers WHERE email = ?").get(email.toLowerCase().trim());

  if (customer && isAccountLocked("customers", customer)) {
    logAuthAttempt("customer", email, req.ip, false);
    return res.status(423).json({ message: "Compte temporairement verrouillé suite à plusieurs échecs. Réessayez dans 15 minutes." });
  }

  if (!customer || !bcrypt.compareSync(password, customer.password)) {
    if (customer) registerFailedAttempt("customers", customer.id);
    logAuthAttempt("customer", email, req.ip, false);
    return res.status(401).json({ message: "Identifiants incorrects." });
  }

  resetFailedAttempts("customers", customer.id);
  logAuthAttempt("customer", email, req.ip, true);
  const token = signToken({ id: customer.id, role: "customer", name: customer.name, email: customer.email });
  res.json({
    token,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      commune: customer.commune,
      loyalty_points: customer.loyalty_points,
      loyalty_lifetime_points: customer.loyalty_lifetime_points,
    },
  });
});

// ---------------------------------------------------------------------------
// CLIENTS - profil courant
// ---------------------------------------------------------------------------
router.get("/me", requireCustomer, (req, res) => {
  const customer = db
    .prepare(
      "SELECT id, name, email, phone, address, commune, loyalty_points, loyalty_lifetime_points, created_at FROM customers WHERE id = ?"
    )
    .get(req.customer.id);
  if (!customer) return res.status(404).json({ message: "Client introuvable." });
  res.json(customer);
});

router.put("/me", requireCustomer, (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  const phone = sanitizeText(req.body.phone, 30);
  const address = sanitizeText(req.body.address, 255);
  const commune = sanitizeText(req.body.commune, 100);
  db.prepare("UPDATE customers SET name = ?, phone = ?, address = ?, commune = ? WHERE id = ?").run(
    name,
    phone,
    address,
    commune,
    req.customer.id
  );
  const customer = db
    .prepare("SELECT id, name, email, phone, address, commune, loyalty_points, loyalty_lifetime_points FROM customers WHERE id = ?")
    .get(req.customer.id);
  res.json(customer);
});

module.exports = router;
