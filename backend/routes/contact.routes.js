const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");
const { writeLimiter, sanitizeText } = require("../middleware/security");

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
}

// Envoi d'un message depuis la page Contact (public)
router.post("/", writeLimiter, (req, res) => {
  const name = sanitizeText(req.body.name, 100);
  const email = (req.body.email || "").trim();
  const phone = req.body.phone ? sanitizeText(req.body.phone, 30) : null;
  const message = sanitizeText(req.body.message, 2000);

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Nom, email et message sont requis." });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Adresse email invalide." });
  }

  db.prepare("INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)").run(
    name,
    email,
    phone,
    message
  );
  res.status(201).json({ message: "Votre message a bien été envoyé. Nous vous répondrons rapidement." });
});

// ---------------------------------------------------------------------------
// ADMIN — boîte de réception
// ---------------------------------------------------------------------------
router.get("/", requireAdmin, (req, res) => {
  const messages = db.prepare("SELECT * FROM contact_messages ORDER BY created_at DESC").all();
  res.json(messages);
});

router.put("/:id/status", requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!["nouveau", "lu", "traite"].includes(status)) {
    return res.status(400).json({ message: "Statut invalide." });
  }
  db.prepare("UPDATE contact_messages SET status = ? WHERE id = ?").run(status, req.params.id);
  const msg = db.prepare("SELECT * FROM contact_messages WHERE id = ?").get(req.params.id);
  res.json(msg);
});

router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM contact_messages WHERE id = ?").run(req.params.id);
  res.json({ message: "Message supprimé." });
});

module.exports = router;
