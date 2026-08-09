require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const compression = require("compression");
const path = require("path");
const fs = require("fs");

const { apiLimiter } = require("./middleware/security");

const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/products.routes");
const categoryRoutes = require("./routes/categories.routes");
const orderRoutes = require("./routes/orders.routes");
const customerRoutes = require("./routes/customers.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const settingsRoutes = require("./routes/settings.routes");
const reviewRoutes = require("./routes/reviews.routes");
const contactRoutes = require("./routes/contact.routes");
const delivererRoutes = require("./routes/deliverers.routes");
const loyaltyRoutes = require("./routes/loyalty.routes");

const app = express();

// Le serveur est potentiellement derrière un reverse-proxy (Nginx, Render...)
// en production : nécessaire pour que express-rate-limit lise la vraie IP.
app.set("trust proxy", 1);

// S'assurer que le dossier uploads existe
const uploadsDir = path.join(__dirname, "uploads");
fs.mkdirSync(path.join(uploadsDir, "products"), { recursive: true });
fs.mkdirSync(path.join(uploadsDir, "categories"), { recursive: true });

// ---------------------------------------------------------------------------
// Sécurité & performance
// ---------------------------------------------------------------------------
app.use(
  helmet({
    // Les images produits sont servies depuis ce même serveur puis affichées
    // dans le frontend sur un autre port en développement : on assouplit la
    // politique de ressources croisées pour ce cas d'usage.
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false, // le frontend (SPA React) gère sa propre CSP via son hébergeur
  })
);
app.use(compression());
app.use(
  cors({
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));
app.use("/api", apiLimiter);

// Fichiers statiques (images produits/catégories) — mise en cache longue durée
app.use(
  "/uploads",
  express.static(uploadsDir, { maxAge: "7d", etag: true })
);

// ---------------------------------------------------------------------------
// Routes API
// ---------------------------------------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/deliverers", delivererRoutes);
app.use("/api/loyalty", loyaltyRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "CayorShop API", timestamp: new Date().toISOString() });
});

// Gestion des erreurs 404
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Ressource introuvable." });
});

// Gestion centralisée des erreurs — ne jamais divulguer la pile d'erreur en production
app.use((err, req, res, next) => {
  console.error(err);
  const isProd = process.env.NODE_ENV === "production";
  res.status(err.status || 500).json({
    message: err.message || "Erreur interne du serveur.",
    ...(isProd ? {} : { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🛍️  CayorShop API démarrée sur http://localhost:${PORT}`);
  console.log(`   Documentation des routes : /api/health\n`);
});
