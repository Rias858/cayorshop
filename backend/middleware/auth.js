const jwt = require("jsonwebtoken");

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) return header.slice(7);
  return null;
}

// Exige un token admin valide
function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ message: "Authentification requise." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "admin" && payload.role !== "super_admin") {
      return res.status(403).json({ message: "Accès administrateur requis." });
    }
    req.admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Session invalide ou expirée." });
  }
}

// Exige un token client valide
function requireCustomer(req, res, next) {
  const token = extractToken(req);
  if (!token) return res.status(401).json({ message: "Veuillez vous connecter." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "customer") {
      return res.status(403).json({ message: "Accès client requis." });
    }
    req.customer = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Session invalide ou expirée." });
  }
}

// Attache le client si connecté, mais n'exige pas la connexion
function optionalCustomer(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (payload.role === "customer") req.customer = payload;
    } catch (err) {
      /* ignore silencieusement */
    }
  }
  next();
}

module.exports = { requireAdmin, requireCustomer, optionalCustomer };
