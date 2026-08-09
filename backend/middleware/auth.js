const jwt = require("jsonwebtoken");

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return null;
}

function verifyRole(req, res, next, expectedRoles, propName) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ message: "Authentification requise." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!expectedRoles.includes(payload.role)) {
      return res.status(403).json({ message: "Accès refusé." });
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

// Attache le client si connecté, mais n'exige pas la connexion
function optionalCustomer(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.role === "customer") req.customer = payload;
    } catch (err) {
      /* ignore silencieusement — utilisateur simplement traité comme invité */
    }
  }
  next();
}

module.exports = { requireAdmin, requireCustomer, requireDeliverer, optionalCustomer };
