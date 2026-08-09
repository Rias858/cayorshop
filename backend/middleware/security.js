const rateLimit = require("express-rate-limit");
const db = require("../db/database");

// ---------------------------------------------------------------------------
// Rate limiting — protège contre le brute-force et les abus de trafic
// ---------------------------------------------------------------------------

// Limite générale appliquée à toute l'API (protège contre les pics de trafic
// anormaux / attaques par déni de service applicatif)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Trop de requêtes. Veuillez réessayer dans quelques minutes." },
});

// Limite stricte sur les routes de connexion (protège contre le brute-force
// de mots de passe) : 8 tentatives / 15 minutes par IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: "Trop de tentatives de connexion. Réessayez dans 15 minutes." },
});

// Limite sur la création de ressources publiques sensibles (inscription,
// avis, messages de contact) pour éviter le spam automatisé
const writeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Trop de tentatives. Merci de réessayer plus tard." },
});

// Limite sur la création de commandes (évite le carding / spam de commandes)
const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Trop de commandes créées récemment. Merci de réessayer plus tard." },
});

// ---------------------------------------------------------------------------
// Verrouillage de compte après échecs répétés (admins, customers, deliverers)
// ---------------------------------------------------------------------------
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MIN = 15;
const ALLOWED_TABLES = new Set(["admins", "customers", "deliverers"]);

function isAccountLocked(table, account) {
  if (!ALLOWED_TABLES.has(table)) throw new Error("Table non autorisée.");
  if (!account.locked_until) return false;
  return new Date(account.locked_until + "Z").getTime() > Date.now();
}

function registerFailedAttempt(table, id) {
  if (!ALLOWED_TABLES.has(table)) throw new Error("Table non autorisée.");
  const row = db.prepare(`SELECT failed_attempts FROM ${table} WHERE id = ?`).get(id);
  const attempts = (row?.failed_attempts || 0) + 1;
  if (attempts >= MAX_ATTEMPTS) {
    const lockUntil = new Date(Date.now() + LOCK_DURATION_MIN * 60 * 1000).toISOString().slice(0, 19);
    db.prepare(`UPDATE ${table} SET failed_attempts = ?, locked_until = ? WHERE id = ?`).run(
      attempts,
      lockUntil,
      id
    );
  } else {
    db.prepare(`UPDATE ${table} SET failed_attempts = ? WHERE id = ?`).run(attempts, id);
  }
}

function resetFailedAttempts(table, id) {
  if (!ALLOWED_TABLES.has(table)) throw new Error("Table non autorisée.");
  db.prepare(`UPDATE ${table} SET failed_attempts = 0, locked_until = NULL WHERE id = ?`).run(id);
}

function logAuthAttempt(scope, identifier, ipAddress, success) {
  try {
    db.prepare(
      "INSERT INTO auth_audit_log (scope, identifier, ip_address, success) VALUES (?, ?, ?, ?)"
    ).run(scope, identifier, ipAddress || null, success ? 1 : 0);
  } catch (err) {
    /* l'audit ne doit jamais bloquer l'authentification */
  }
}

// Nettoyage basique des chaînes libres (retire balises HTML/scripts) pour
// limiter les risques de XSS stocké dans les champs texte libres (avis,
// messages de contact, notes de commande...)
function sanitizeText(value, maxLength = 2000) {
  if (typeof value !== "string") return value;
  return value
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, maxLength);
}

module.exports = {
  apiLimiter,
  loginLimiter,
  writeLimiter,
  orderLimiter,
  isAccountLocked,
  registerFailedAttempt,
  resetFailedAttempts,
  logAuthAttempt,
  sanitizeText,
};
