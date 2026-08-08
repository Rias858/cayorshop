const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

function slugify(str) {
  return str
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Liste publique, avec compteur de produits actifs
router.get("/", (req, res) => {
  const categories = db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.status = 'active'
       GROUP BY c.id
       ORDER BY c.name ASC`
    )
    .all();
  res.json(categories);
});

router.get("/:slug", (req, res) => {
  const category = db.prepare("SELECT * FROM categories WHERE slug = ?").get(req.params.slug);
  if (!category) return res.status(404).json({ message: "Catégorie introuvable." });
  res.json(category);
});

// Création (admin)
router.post("/", requireAdmin, (req, res) => {
  const { name, description, image } = req.body;
  if (!name) return res.status(400).json({ message: "Le nom est requis." });
  try {
    const slug = slugify(name);
    const info = db
      .prepare("INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)")
      .run(name.trim(), slug, description || null, image || null);
    const category = db.prepare("SELECT * FROM categories WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(category);
  } catch (err) {
    res.status(409).json({ message: "Cette catégorie existe déjà." });
  }
});

// Mise à jour (admin)
router.put("/:id", requireAdmin, (req, res) => {
  const { name, description, image } = req.body;
  const exists = db.prepare("SELECT id FROM categories WHERE id = ?").get(req.params.id);
  if (!exists) return res.status(404).json({ message: "Catégorie introuvable." });
  const slug = name ? slugify(name) : undefined;
  db.prepare(
    `UPDATE categories SET
      name = COALESCE(?, name),
      slug = COALESCE(?, slug),
      description = COALESCE(?, description),
      image = COALESCE(?, image)
     WHERE id = ?`
  ).run(name || null, slug || null, description ?? null, image ?? null, req.params.id);
  const category = db.prepare("SELECT * FROM categories WHERE id = ?").get(req.params.id);
  res.json(category);
});

// Suppression (admin)
router.delete("/:id", requireAdmin, (req, res) => {
  const inUse = db.prepare("SELECT COUNT(*) AS n FROM products WHERE category_id = ?").get(req.params.id);
  if (inUse.n > 0) {
    return res.status(400).json({
      message: `Impossible de supprimer : ${inUse.n} produit(s) associé(s) à cette catégorie.`,
    });
  }
  db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  res.json({ message: "Catégorie supprimée." });
});

module.exports = router;
