const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");
const { getStoreStatus } = require("../utils/hours");

const router = express.Router();

router.get("/", (req, res) => {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
});

// Statut d'ouverture en temps réel de la boutique (utilisé par le checkout
// pour prévenir le client si sa commande sera traitée différée)
router.get("/store-status", (req, res) => {
  const rows = db.prepare("SELECT key, value FROM settings").all();
  const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  res.json(getStoreStatus(settings));
});

router.put("/", requireAdmin, (req, res) => {
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (@key, @value) ON CONFLICT(key) DO UPDATE SET value = @value"
  );
  const tx = db.transaction((entries) => {
    entries.forEach(([key, value]) => upsert.run({ key, value: String(value) }));
  });
  tx(Object.entries(req.body));
  const rows = db.prepare("SELECT key, value FROM settings").all();
  res.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
});

module.exports = router;
