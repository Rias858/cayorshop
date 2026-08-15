const jwt = require("jsonwebtoken");
const db = require("../db/database");

const TABLE_BY_ROLE = {
  admin: "admins",
  super_admin: "admins",
  customer: "customers",
  deliverer: "deliverers",
};

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return null;
}

// Vérifie que le compte encodé dans le token existe TOUJOURS en base.
// Indispensable en environnement de développement/démonstration où la base
// peut être réinitialisée (npm run seed) pendant qu'un navigateur conserve
// un token "valide" (signature correcte, non expiré) mais qui pointe
// désormais vers un identifiant inexistant — ce qui provoquait auparavant
// un crash brutal ("FOREIGN KEY constraint failed") dès la première
// écriture en base utilisant cet identifiant (ex : création de commande).
function accountStillExists(role, id) {
  const table = TABLE_BY_ROLE[role];
  if (!table) return false;
  const row = db.prepare(`SELECT id FROM ${table} WHERE id = ?`).get(id);
  return !!row;
}

function verifyRole(req, res, next, expectedRoles, propName) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ message: "Authentification requise." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!expectedRoles.includes(payload.role)) {
      return res.status(403).json({ message: "Accès refusé." });
    }
    if (!accountStillExists(payload.role, payload.id)) {
      return res.status(401).json({
        message: "Votre session n'est plus valide (compte introuvable). Merci de vous reconnecter.",
        code: "STALE_SESSION",
      });
    }
    req[propName] = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Session invalide ou expirée." });
  }
}

// Exige un token admin valide
function requireAdmin(req, res, next) {
  verifyRole(req, res, next, ["admin", "super_admin"], "admin");
}

// Exige un token client valide
function requireCustomer(req, res, next) {
  verifyRole(req, res, next, ["customer"], "customer");
}

// Exige un token livreur valide
function requireDeliverer(req, res, next) {
  verifyRole(req, res, next, ["deliverer"], "deliverer");
}

// Attache le client si connecté, mais n'exige pas la connexion.
// Si le token est structurellement valide mais que le compte n'existe
// plus, on traite simplement la requête comme si l'utilisateur était un
// invité (pas de req.customer) plutôt que de planter plus loin.
function optionalCustomer(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.role === "customer" && accountStillExists("customer", payload.id)) {
        req.customer = payload;
      }
    } catch (err) {
      /* ignore silencieusement — utilisateur simplement traité comme invité */
    }
  }
  next();
}

module.exports = { requireAdmin, requireCustomer, requireDeliverer, optionalCustomer };
