const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "cayorshop.sqlite");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ---------------------------------------------------------------------------
// Schéma de la base de données — CayorShop v2
// ---------------------------------------------------------------------------
db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  image       TEXT,
  created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  description     TEXT,
  price           REAL NOT NULL,
  compare_price   REAL,
  stock           INTEGER NOT NULL DEFAULT 0,
  sku             TEXT UNIQUE,
  category_id     INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  origin_country  TEXT,
  image           TEXT,
  images          TEXT,
  featured        INTEGER DEFAULT 0,
  status          TEXT DEFAULT 'active',
  created_at      TEXT DEFAULT (datetime('now')),
  updated_at      TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admins (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  password        TEXT NOT NULL,
  role            TEXT DEFAULT 'admin',
  failed_attempts INTEGER DEFAULT 0,
  locked_until    TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  name                    TEXT NOT NULL,
  email                   TEXT NOT NULL UNIQUE,
  phone                   TEXT,
  password                TEXT NOT NULL,
  address                 TEXT,
  commune                 TEXT,
  loyalty_points          INTEGER NOT NULL DEFAULT 0,
  loyalty_lifetime_points INTEGER NOT NULL DEFAULT 0,
  failed_attempts         INTEGER DEFAULT 0,
  locked_until            TEXT,
  created_at              TEXT DEFAULT (datetime('now'))
);

-- Livreurs (équipe de livraison locale)
CREATE TABLE IF NOT EXISTS deliverers (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  name              TEXT NOT NULL,
  phone             TEXT NOT NULL,
  whatsapp          TEXT,
  password          TEXT NOT NULL,
  vehicle           TEXT DEFAULT 'moto',
  status            TEXT NOT NULL DEFAULT 'actif',
  last_lat          REAL,
  last_lng          REAL,
  last_location_at  TEXT,
  failed_attempts   INTEGER DEFAULT 0,
  locked_until      TEXT,
  created_at        TEXT DEFAULT (datetime('now'))
);

-- Programme de fidélité "Teranga Rewards"
CREATE TABLE IF NOT EXISTS loyalty_rewards (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  description  TEXT,
  points_cost  INTEGER NOT NULL,
  type         TEXT NOT NULL, -- reduction / livraison_gratuite / cadeau
  value        TEXT,           -- montant FCFA pour 'reduction', libellé pour 'cadeau'
  active       INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS loyalty_redemptions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id  INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  reward_id    INTEGER NOT NULL REFERENCES loyalty_rewards(id),
  points_spent INTEGER NOT NULL,
  code         TEXT NOT NULL UNIQUE,
  status       TEXT NOT NULL DEFAULT 'active', -- active / utilise / expire
  created_at   TEXT DEFAULT (datetime('now')),
  used_at      TEXT
);

CREATE TABLE IF NOT EXISTS orders (
  id                          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number                TEXT NOT NULL UNIQUE,
  customer_id                 INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  customer_name               TEXT NOT NULL,
  customer_phone              TEXT NOT NULL,
  customer_email              TEXT,
  delivery_address            TEXT NOT NULL,
  commune                     TEXT NOT NULL,
  delivery_lat                REAL,
  delivery_lng                REAL,
  payment_method              TEXT NOT NULL DEFAULT 'wave',
  payment_status              TEXT NOT NULL DEFAULT 'en_attente_paiement',
  status                      TEXT NOT NULL DEFAULT 'en_attente',
  subtotal                    REAL NOT NULL,
  delivery_fee                REAL NOT NULL DEFAULT 0,
  discount_amount             REAL NOT NULL DEFAULT 0,
  loyalty_redemption_id       INTEGER REFERENCES loyalty_redemptions(id) ON DELETE SET NULL,
  total                       REAL NOT NULL,
  notes                       TEXT,
  deliverer_id                INTEGER REFERENCES deliverers(id) ON DELETE SET NULL,
  deliverer_assigned_at       TEXT,
  delivery_confirmation_code  TEXT,
  customer_confirmed_at       TEXT,
  loyalty_points_earned       INTEGER DEFAULT 0,
  loyalty_points_credited     INTEGER DEFAULT 0,
  placed_after_hours          INTEGER DEFAULT 0,
  expected_processing_at      TEXT,
  created_at                  TEXT DEFAULT (datetime('now')),
  updated_at                  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  unit_price   REAL NOT NULL,
  quantity     INTEGER NOT NULL,
  image        TEXT
);

-- Avis produits (modérés par l'administrateur)
CREATE TABLE IF NOT EXISTS reviews (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id    INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  customer_id   INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  order_id      INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT,
  status        TEXT NOT NULL DEFAULT 'en_attente', -- en_attente / approuve / rejete
  created_at    TEXT DEFAULT (datetime('now'))
);

-- Messages du formulaire de contact
CREATE TABLE IF NOT EXISTS contact_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT,
  message    TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'nouveau', -- nouveau / lu / traite
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS loyalty_ledger (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  order_id    INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  points      INTEGER NOT NULL, -- positif = gagné, négatif = dépensé
  reason      TEXT NOT NULL,
  created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);

-- Journal des tentatives de connexion (sécurité / audit)
CREATE TABLE IF NOT EXISTS auth_audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  scope      TEXT NOT NULL, -- admin / customer / deliverer
  identifier TEXT NOT NULL,
  ip_address TEXT,
  success    INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_deliverer ON orders(deliverer_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON reviews(status);
CREATE INDEX IF NOT EXISTS idx_contact_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_loyalty_ledger_customer ON loyalty_ledger(customer_id);
CREATE INDEX IF NOT EXISTS idx_auth_audit_identifier ON auth_audit_log(identifier, created_at);
`);

module.exports = db;
