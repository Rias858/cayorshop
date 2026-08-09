const express = require("express");
const db = require("../db/database");
const { requireAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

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

// ---------------------------------------------------------------------------
// GET /api/products - catalogue public avec filtres, recherche, tri, pagination
// ---------------------------------------------------------------------------
router.get("/", (req, res) => {
  const {
    search = "",
    category = "",
    minPrice,
    maxPrice,
    featured,
    sort = "recent",
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const where = [];
  const params = {};

  if (!includeInactive) {
    where.push("p.status = 'active'");
  }
  if (search) {
    where.push("(p.name LIKE @search OR p.description LIKE @search OR p.origin_country LIKE @search)");
    params.search = `%${search}%`;
  }
  if (category) {
    where.push("c.slug = @category");
    params.category = category;
  }
  if (minPrice) {
    where.push("p.price >= @minPrice");
    params.minPrice = Number(minPrice);
  }
  if (maxPrice) {
    where.push("p.price <= @maxPrice");
    params.maxPrice = Number(maxPrice);
  }
  if (featured) {
    where.push("p.featured = 1");
  }

  const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  let orderBy = "p.created_at DESC";
  if (sort === "price_asc") orderBy = "p.price ASC";
  if (sort === "price_desc") orderBy = "p.price DESC";
  if (sort === "name_asc") orderBy = "p.name ASC";
  if (sort === "stock_asc") orderBy = "p.stock ASC";

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(60, Math.max(1, parseInt(limit, 10) || 12));
  const offset = (pageNum - 1) * limitNum;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM products p LEFT JOIN categories c ON c.id = p.category_id ${whereClause}`)
    .get(params);

  const items = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE product_id = p.id AND status = 'approuve') AS avg_rating,
              (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND status = 'approuve') AS reviews_count
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit: limitNum, offset });

  res.json({
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total: totalRow.total,
      totalPages: Math.max(1, Math.ceil(totalRow.total / limitNum)),
    },
  });
});

// GET /api/products/:slug - détail public
router.get("/:slug", (req, res) => {
  const product = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE product_id = p.id AND status = 'approuve') AS avg_rating,
              (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND status = 'approuve') AS reviews_count
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ?`
    )
    .get(req.params.slug);
  if (!product) return res.status(404).json({ message: "Produit introuvable." });

  const related = db
    .prepare(
      `SELECT id, name, slug, price, compare_price, image, stock FROM products
       WHERE category_id = ? AND id != ? AND status = 'active' LIMIT 4`
    )
    .all(product.category_id, product.id);

  res.json({ ...product, related });
});

// ---------------------------------------------------------------------------
// ADMIN - création
// ---------------------------------------------------------------------------
router.post("/", requireAdmin, upload.single("image"), (req, res) => {
  const { name, description, price, compare_price, stock, sku, category_id, origin_country, featured, status } =
    req.body;
  if (!name || !price) return res.status(400).json({ message: "Nom et prix sont requis." });

  const slug = slugify(name) + "-" + Date.now().toString().slice(-5);
  const image = req.file ? `/uploads/products/${req.file.filename}` : req.body.image || null;

  try {
    const info = db
      .prepare(
        `INSERT INTO products
          (name, slug, description, price, compare_price, stock, sku, category_id, origin_country, image, images, featured, status)
         VALUES (@name, @slug, @description, @price, @compare_price, @stock, @sku, @category_id, @origin_country, @image, @images, @featured, @status)`
      )
      .run({
        name: name.trim(),
        slug,
        description: description || null,
        price: Number(price),
        compare_price: compare_price ? Number(compare_price) : null,
        stock: Number(stock) || 0,
        sku: sku || `CYR-${Date.now().toString().slice(-6)}`,
        category_id: category_id || null,
        origin_country: origin_country || null,
        image,
        images: JSON.stringify(image ? [image] : []),
        featured: featured === "true" || featured === true ? 1 : 0,
        status: status || "active",
      });
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: "Erreur lors de la création du produit.", detail: err.message });
  }
});

// ADMIN - liste complète (avec inactifs) pour la gestion
router.get("/admin/all", requireAdmin, (req, res) => {
  const items = db
    .prepare(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.created_at DESC`
    )
    .all();
  res.json(items);
});

// ADMIN - mise à jour
router.put("/:id", requireAdmin, upload.single("image"), (req, res) => {
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!existing) return res.status(404).json({ message: "Produit introuvable." });

  const { name, description, price, compare_price, stock, sku, category_id, origin_country, featured, status } =
    req.body;
  const image = req.file ? `/uploads/products/${req.file.filename}` : req.body.image || existing.image;

  db.prepare(
    `UPDATE products SET
      name = ?, description = ?, price = ?, compare_price = ?, stock = ?, sku = ?,
      category_id = ?, origin_country = ?, image = ?, featured = ?, status = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    name || existing.name,
    description ?? existing.description,
    price !== undefined ? Number(price) : existing.price,
    compare_price !== undefined && compare_price !== "" ? Number(compare_price) : null,
    stock !== undefined ? Number(stock) : existing.stock,
    sku || existing.sku,
    category_id !== undefined ? category_id || null : existing.category_id,
    origin_country ?? existing.origin_country,
    image,
    featured === "true" || featured === true ? 1 : featured === "false" || featured === false ? 0 : existing.featured,
    status || existing.status,
    req.params.id
  );

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  res.json(product);
});

// ADMIN - suppression
router.delete("/:id", requireAdmin, (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ message: "Produit supprimé." });
});

module.exports = router;
