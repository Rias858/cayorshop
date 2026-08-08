const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db/database");
const { requireCustomer } = require("../middleware/auth");

const router = express.Router();

function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// ---------------------------------------------------------------------------
// ADMIN
// ---------------------------------------------------------------------------
router.post("/admin/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis." });
  }
  const admin = db.prepare("SELECT * FROM admins WHERE email = ?").get(email.toLowerCase().trim());
  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ message: "Identifiants incorrects." });
  }
  const token = signToken({ id: admin.id, role: "admin", name: admin.name, email: admin.email });
  res.json({
    token,
    admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
  });
});

// ---------------------------------------------------------------------------
// CLIENTS - inscription
// ---------------------------------------------------------------------------
router.post("/register", (req, res) => {
  const { name, email, phone, password, address, commune } = req.body;
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ message: "Nom, email, téléphone et mot de passe sont requis." });
  }
  const existing = db.prepare("SELECT id FROM customers WHERE email = ?").get(email.toLowerCase().trim());
  if (existing) {
    return res.status(409).json({ message: "Un compte existe déjà avec cet email." });
  }
  const hashed = bcrypt.hashSync(password, 10);
  const info = db
    .prepare(
      "INSERT INTO customers (name, email, phone, password, address, commune) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(name.trim(), email.toLowerCase().trim(), phone.trim(), hashed, address || null, commune || null);

  const customer = db.prepare("SELECT id, name, email, phone, address, commune FROM customers WHERE id = ?").get(
    info.lastInsertRowid
  );
  const token = signToken({ id: customer.id, role: "customer", name: customer.name, email: customer.email });
  res.status(201).json({ token, customer });
});

// ---------------------------------------------------------------------------
// CLIENTS - connexion
// ---------------------------------------------------------------------------
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email et mot de passe requis." });
  }
  const customer = db.prepare("SELECT * FROM customers WHERE email = ?").get(email.toLowerCase().trim());
  if (!customer || !bcrypt.compareSync(password, customer.password)) {
    return res.status(401).json({ message: "Identifiants incorrects." });
  }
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
    },
  });
});

// ---------------------------------------------------------------------------
// CLIENTS - profil courant
// ---------------------------------------------------------------------------
router.get("/me", requireCustomer, (req, res) => {
  const customer = db
    .prepare("SELECT id, name, email, phone, address, commune, created_at FROM customers WHERE id = ?")
    .get(req.customer.id);
  if (!customer) return res.status(404).json({ message: "Client introuvable." });
  res.json(customer);
});

router.put("/me", requireCustomer, (req, res) => {
  const { name, phone, address, commune } = req.body;
  db.prepare("UPDATE customers SET name = ?, phone = ?, address = ?, commune = ? WHERE id = ?").run(
    name,
    phone,
    address,
    commune,
    req.customer.id
  );
  const customer = db
    .prepare("SELECT id, name, email, phone, address, commune FROM customers WHERE id = ?")
    .get(req.customer.id);
  res.json(customer);
});

module.exports = router;
