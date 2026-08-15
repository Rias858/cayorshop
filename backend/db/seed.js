/**
 * Script d'amorçage (seed) de la base de données CayorShop.
 * Crée les catégories, les produits, le compte administrateur et des
 * visuels placeholder générés localement (aucune dépendance internet),
 * afin que l'application fonctionne hors-ligne pour la démonstration.
 *
 * Usage : npm run seed
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./database");

const UPLOADS_DIR = path.join(__dirname, "..", "uploads", "products");
const CAT_DIR = path.join(__dirname, "..", "uploads", "categories");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(CAT_DIR, { recursive: true });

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

// Échappe les caractères spéciaux XML pour un SVG strictement valide
// (certains lecteurs/moteurs de rendu stricts rejettent un XML mal formé,
// par exemple un "&" non échappé dans un nom de catégorie comme "Mode & Chaussures")
function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Génère une image SVG placeholder (dégradé + libellé) - 100% locale
function makePlaceholder(filePath, label, colorA, colorB) {
  const safeLabel = escapeXml(label);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="700" viewBox="0 0 700 700">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${colorA}"/>
      <stop offset="100%" stop-color="${colorB}"/>
    </linearGradient>
    <pattern id="p" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="60" height="60" fill="none"/>
      <path d="M30 0 L60 30 L30 60 L0 30 Z" fill="#ffffff" opacity="0.055"/>
    </pattern>
  </defs>
  <rect width="700" height="700" fill="url(#g)"/>
  <rect width="700" height="700" fill="url(#p)"/>
  <text x="350" y="365" font-family="Arial, sans-serif" font-size="40" font-weight="700"
        fill="#ffffff" text-anchor="middle" opacity="0.92">${safeLabel}</text>
  <text x="350" y="410" font-family="Arial, sans-serif" font-size="20" font-weight="500"
        fill="#ffffff" text-anchor="middle" opacity="0.75">CayorShop</text>
</svg>`;
  fs.writeFileSync(filePath, svg, "utf-8");
}

const palette = [
  ["#2F4C86", "#1B2A4A"],
  ["#E8A33D", "#C97C1B"],
  ["#E0633B", "#B8462A"],
  ["#3E6B5C", "#274A3F"],
  ["#7A4B8C", "#4E2E5E"],
  ["#1B7A8C", "#0F4C57"],
];

console.log("→ Nettoyage des tables...");
db.exec(`
  DELETE FROM loyalty_ledger;
  DELETE FROM loyalty_redemptions;
  DELETE FROM loyalty_rewards;
  DELETE FROM reviews;
  DELETE FROM contact_messages;
  DELETE FROM order_items;
  DELETE FROM orders;
  DELETE FROM deliverers;
  DELETE FROM products;
  DELETE FROM categories;
  DELETE FROM admins;
  DELETE FROM customers;
  DELETE FROM settings;
  DELETE FROM auth_audit_log;
`);

console.log("→ Création des catégories...");
const categories = [
  { name: "Téléphonie & Électronique", description: "Smartphones, écouteurs, chargeurs et accessoires high-tech importés." },
  { name: "Mode & Chaussures", description: "Vêtements, baskets et articles de mode tendance venus d'ailleurs." },
  { name: "Beauté & Cosmétiques", description: "Soins de la peau, parfums et produits capillaires importés." },
  { name: "Maison & Cuisine", description: "Petit électroménager et articles pratiques pour la maison." },
  { name: "Bijoux & Accessoires", description: "Montres, bijoux fantaisie, sacs et lunettes." },
  { name: "Sport & Loisirs", description: "Équipements sportifs et articles de loisirs importés." },
];

const insertCategory = db.prepare(
  "INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)"
);
const categoryIds = {};
categories.forEach((c, i) => {
  const slug = slugify(c.name);
  const imgFile = `${slug}.svg`;
  makePlaceholder(path.join(CAT_DIR, imgFile), c.name, palette[i % palette.length][0], palette[i % palette.length][1]);
  const info = insertCategory.run(c.name, slug, c.description, `/uploads/categories/${imgFile}`);
  categoryIds[c.name] = info.lastInsertRowid;
});

console.log("→ Création des produits...");
const products = [
  // Téléphonie & Électronique
  { cat: "Téléphonie & Électronique", name: "Écouteurs sans fil TWS Pro X", price: 12500, compare: 18000, stock: 42, origin: "Chine", desc: "Écouteurs Bluetooth 5.3 avec réduction de bruit active, autonomie 30h avec boîtier de charge." },
  { cat: "Téléphonie & Électronique", name: "Chargeur rapide 65W GaN 3 ports", price: 9500, compare: null, stock: 60, origin: "Chine", desc: "Chargeur compact à charge rapide, compatible smartphones, tablettes et ordinateurs portables." },
  { cat: "Téléphonie & Électronique", name: "Powerbank 20000mAh Slim", price: 15000, compare: 19500, stock: 35, origin: "Émirats Arabes Unis", desc: "Batterie externe fine avec double sortie USB-A et USB-C, charge rapide 22.5W." },
  { cat: "Téléphonie & Électronique", name: "Montre connectée Watch Fit 3", price: 22000, compare: 28000, stock: 25, origin: "Chine", desc: "Montre intelligente avec suivi santé, notifications, étanche IP68, autonomie 7 jours." },
  { cat: "Téléphonie & Électronique", name: "Enceinte Bluetooth portable BassBoost", price: 17500, compare: null, stock: 30, origin: "Chine", desc: "Enceinte portative résistante à l'eau, son puissant, autonomie 12h." },
  { cat: "Téléphonie & Électronique", name: "Coque + Verre trempé iPhone (lot)", price: 4000, compare: 6000, stock: 100, origin: "Chine", desc: "Lot de protection complet : coque silicone renforcée et verre trempé anti-choc." },

  // Mode & Chaussures
  { cat: "Mode & Chaussures", name: "Baskets running AirStep Homme", price: 19500, compare: 25000, stock: 28, origin: "Turquie", desc: "Baskets légères et respirantes, semelle amortissante, disponibles du 40 au 45." },
  { cat: "Mode & Chaussures", name: "Ensemble jogging Premium Unisexe", price: 14000, compare: null, stock: 40, origin: "Turquie", desc: "Ensemble jogging en molleton doux, coupe moderne, plusieurs coloris." },
  { cat: "Mode & Chaussures", name: "Sandales cuir femme Élégance", price: 11000, compare: 15000, stock: 33, origin: "Maroc", desc: "Sandales en cuir véritable, finition soignée, confort toute la journée." },
  { cat: "Mode & Chaussures", name: "Chemise homme coupe slim", price: 9000, compare: null, stock: 45, origin: "Turquie", desc: "Chemise en coton mélangé, coupe slim moderne, idéale bureau et sorties." },
  { cat: "Mode & Chaussures", name: "Robe wax imprimée tendance", price: 16500, compare: 21000, stock: 20, origin: "Côte d'Ivoire", desc: "Robe confectionnée en tissu wax de qualité, coupe cintrée élégante." },

  // Beauté & Cosmétiques
  { cat: "Beauté & Cosmétiques", name: "Coffret soin visage éclat", price: 13500, compare: 17500, stock: 38, origin: "Corée du Sud", desc: "Coffret 5 produits : nettoyant, tonique, sérum, crème et contour des yeux." },
  { cat: "Beauté & Cosmétiques", name: "Parfum Oud Intense 100ml", price: 21000, compare: 27000, stock: 22, origin: "Émirats Arabes Unis", desc: "Eau de parfum longue tenue aux notes boisées et orientales." },
  { cat: "Beauté & Cosmétiques", name: "Kit lissage capillaire professionnel", price: 18500, compare: null, stock: 15, origin: "Brésil", desc: "Kit complet pour lissage à domicile, résultat salon professionnel." },
  { cat: "Beauté & Cosmétiques", name: "Crème hydratante karité & argan", price: 6500, compare: 8500, stock: 55, origin: "Maroc", desc: "Crème corporelle nourrissante au beurre de karité et huile d'argan." },

  // Maison & Cuisine
  { cat: "Maison & Cuisine", name: "Blender multifonction 1200W", price: 27500, compare: 34000, stock: 18, origin: "Chine", desc: "Mixeur puissant avec 4 vitesses, bol en verre 1.5L, lames en inox." },
  { cat: "Maison & Cuisine", name: "Bouilloire électrique inox 1.8L", price: 12000, compare: null, stock: 26, origin: "Chine", desc: "Bouilloire rapide à ébullition, arrêt automatique, base rotative 360°." },
  { cat: "Maison & Cuisine", name: "Set de casseroles antiadhésives (5 pcs)", price: 32000, compare: 42000, stock: 12, origin: "Turquie", desc: "Set complet de cuisine, revêtement céramique antiadhésif, tous feux." },
  { cat: "Maison & Cuisine", name: "Lampe LED solaire rechargeable", price: 8500, compare: 11000, stock: 50, origin: "Chine", desc: "Lampe d'intérieur/extérieur à panneau solaire, 3 modes d'éclairage." },

  // Bijoux & Accessoires
  { cat: "Bijoux & Accessoires", name: "Montre homme classique acier", price: 23500, compare: 30000, stock: 20, origin: "Suisse (assemblage import)", desc: "Montre bracelet acier inoxydable, étanche, mouvement quartz précis." },
  { cat: "Bijoux & Accessoires", name: "Sac à main femme cuir façon tendance", price: 17000, compare: 22000, stock: 24, origin: "Turquie", desc: "Sac spacieux en simili-cuir haut de gamme, plusieurs compartiments." },
  { cat: "Bijoux & Accessoires", name: "Lunettes de soleil polarisées", price: 7500, compare: 10000, stock: 40, origin: "Chine", desc: "Protection UV400, monture légère incassable, style unisexe." },

  // Sport & Loisirs
  { cat: "Sport & Loisirs", name: "Tapis de yoga antidérapant Premium", price: 10500, compare: null, stock: 30, origin: "Inde", desc: "Tapis épais 8mm, surface antidérapante, sangle de transport incluse." },
  { cat: "Sport & Loisirs", name: "Set haltères ajustables 2x10kg", price: 24000, compare: 29500, stock: 16, origin: "Chine", desc: "Haltères réglables pour musculation à domicile, poignée ergonomique." },
];

const insertProduct = db.prepare(`
  INSERT INTO products
    (name, slug, description, price, compare_price, stock, sku, category_id, origin_country, image, images, featured, status)
  VALUES (@name, @slug, @description, @price, @compare_price, @stock, @sku, @category_id, @origin_country, @image, @images, @featured, 'active')
`);

let skuCounter = 1000;
products.forEach((p, idx) => {
  const slug = slugify(p.name);
  const imgFile = `${slug}.svg`;
  const color = palette[idx % palette.length];
  makePlaceholder(path.join(UPLOADS_DIR, imgFile), p.name.split(" ").slice(0, 3).join(" "), color[0], color[1]);
  const imagePath = `/uploads/products/${imgFile}`;
  insertProduct.run({
    name: p.name,
    slug,
    description: p.desc,
    price: p.price,
    compare_price: p.compare || null,
    stock: p.stock,
    sku: `CYR-${skuCounter++}`,
    category_id: categoryIds[p.cat],
    origin_country: p.origin,
    image: imagePath,
    images: JSON.stringify([imagePath]),
    featured: idx % 4 === 0 ? 1 : 0,
  });
});

console.log("→ Création du compte administrateur...");
const adminEmail = process.env.ADMIN_EMAIL || "admin@cayorshop.sn";
const adminPassword = process.env.ADMIN_PASSWORD || "CayorAdmin@2026";
const hashed = bcrypt.hashSync(adminPassword, 10);
db.prepare("INSERT INTO admins (name, email, password, role) VALUES (?, ?, ?, ?)").run(
  "Administrateur CayorShop",
  adminEmail,
  hashed,
  "super_admin"
);

console.log("→ Création d'un client de démonstration...");
const demoCustomerInfo = db
  .prepare(
    "INSERT INTO customers (name, email, phone, password, address, commune, loyalty_points, loyalty_lifetime_points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  )
  .run(
    "Fatou Diop",
    "client@cayorshop.sn",
    "771234567",
    bcrypt.hashSync("Client@2026", 10),
    "Cité Lamy, Rue 12",
    "Thiès Nord",
    1450,
    3450
  );
const demoCustomerId = demoCustomerInfo.lastInsertRowid;
db.prepare("INSERT INTO loyalty_ledger (customer_id, points, reason) VALUES (?, ?, ?)").run(
  demoCustomerId,
  3450,
  "Points cumulés — historique de démonstration"
);
db.prepare("INSERT INTO loyalty_ledger (customer_id, points, reason) VALUES (?, ?, ?)").run(
  demoCustomerId,
  -2000,
  "Échange contre : Livraison gratuite pendant 1 mois"
);

console.log("→ Création de l'équipe de livraison...");
const deliverers = [
  { name: "Ibrahima Sarr", phone: "770001122", whatsapp: "221770001122", vehicle: "moto" },
  { name: "Modou Gueye", phone: "770003344", whatsapp: "221770003344", vehicle: "moto" },
];
const insertDeliverer = db.prepare(
  "INSERT INTO deliverers (name, phone, whatsapp, password, vehicle, status) VALUES (?, ?, ?, ?, ?, 'actif')"
);
const delivererIds = deliverers.map(
  (d) => insertDeliverer.run(d.name, d.phone, d.whatsapp, bcrypt.hashSync("Livreur@2026", 10), d.vehicle).lastInsertRowid
);

console.log("→ Catalogue du programme de fidélité Teranga Rewards...");
const rewards = [
  { name: "Réduction de 1 000 FCFA", description: "Une réduction immédiate sur votre prochaine commande.", points_cost: 500, type: "reduction", value: "1000" },
  { name: "Réduction de 2 500 FCFA", description: "Pour les membres qui font le plein de points !", points_cost: 1200, type: "reduction", value: "2500" },
  { name: "Livraison gratuite pendant 1 mois", description: "Toutes vos commandes livrées gratuitement pendant 30 jours.", points_cost: 2000, type: "livraison_gratuite", value: null },
  { name: "Cadeau surprise CayorShop", description: "Un article surprise soigneusement choisi, glissé dans votre prochain colis.", points_cost: 3000, type: "cadeau", value: null },
];
const insertReward = db.prepare(
  "INSERT INTO loyalty_rewards (name, description, points_cost, type, value) VALUES (?, ?, ?, ?, ?)"
);
const rewardIds = rewards.map((r) => insertReward.run(r.name, r.description, r.points_cost, r.type, r.value).lastInsertRowid);

// Historique d'échange de démonstration (déjà comptabilisé ci-dessus dans le solde)
db.prepare(
  "INSERT INTO loyalty_redemptions (customer_id, reward_id, points_spent, code, status, used_at) VALUES (?, ?, ?, ?, 'utilise', datetime('now', '-3 days'))"
).run(demoCustomerId, rewardIds[2], 2000, "TRG-DEMO0001");

console.log("→ Avis produits de démonstration...");
const allProducts = db.prepare("SELECT id FROM products").all();
const sampleReviews = [
  { name: "Aïssatou Ndiaye", rating: 5, comment: "Excellent produit, conforme à la description et livré rapidement à Thiès Nord. Je recommande !" },
  { name: "Moussa Fall", rating: 4, comment: "Très bon rapport qualité-prix. Le livreur a été ponctuel et courtois." },
  { name: "Astou Mbaye", rating: 5, comment: "J'ai adoré le petit mot de remerciement dans le colis, ça change des grandes plateformes." },
  { name: "Cheikh Diouf", rating: 3, comment: "Bon produit mais le délai de livraison a été un peu plus long que prévu." },
  { name: "Ndeye Fatou Sy", rating: 5, comment: "Deuxième commande chez CayorShop, toujours aussi satisfaite. Le programme de fidélité est top." },
  { name: "Ousmane Ba", rating: 4, comment: "Qualité au rendez-vous, je repasserai commande bientôt." },
];
const insertReview = db.prepare(
  "INSERT INTO reviews (product_id, customer_name, rating, comment, status, created_at) VALUES (?, ?, ?, ?, 'approuve', datetime('now', ?))"
);
sampleReviews.forEach((r, i) => {
  const product = allProducts[(i * 4) % allProducts.length];
  insertReview.run(product.id, r.name, r.rating, r.comment, `-${(i + 1) * 3} days`);
});
// Un avis en attente de modération pour illustrer le workflow admin
insertReview.run(allProducts[5].id, "Client anonyme", 2, "Produit correct mais je m'attendais à mieux pour le prix.", "-1 days");
db.prepare("UPDATE reviews SET status = 'en_attente' WHERE customer_name = 'Client anonyme'").run();

console.log("→ Messages de contact de démonstration...");
const insertMessage = db.prepare(
  "INSERT INTO contact_messages (name, email, phone, message, status, created_at) VALUES (?, ?, ?, ?, ?, datetime('now', ?))"
);
insertMessage.run("Khady Diallo", "khady.diallo@example.com", "776543210", "Bonjour, avez-vous ce modèle de montre en plusieurs coloris ? Merci.", "nouveau", "-2 hours");
insertMessage.run("Pape Amadou Sow", "pape.sow@example.com", "775551234", "Bonjour, est-il possible de livrer à Mbour également ?", "lu", "-1 days");

console.log("→ Paramètres de la boutique...");
const settings = {
  store_name: "CayorShop",
  store_tagline: "Le meilleur de l'import, livré à Thiès",
  store_phone: "+221 77 123 45 67",
  store_email: "contact@cayorshop.sn",
  store_address: "Avenue Léopold Sédar Senghor, Thiès, Sénégal",
  delivery_fee_thies: "1000",
  delivery_fee_other: "2500",
  free_delivery_threshold: "50000",
  currency: "FCFA",
  wave_merchant_number: "+221 77 123 45 67",
  orange_money_merchant_number: "+221 78 123 45 67",
  store_opening_time: "08:30",
  store_closing_time: "20:00",
};
const setSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
Object.entries(settings).forEach(([k, v]) => setSetting.run(k, v));

console.log("\n✅ Base de données amorcée avec succès !");
console.log(`   Catégories : ${categories.length}`);
console.log(`   Produits   : ${products.length}`);
console.log(`   Livreurs   : ${deliverers.length}`);
console.log(`   Récompenses fidélité : ${rewards.length}`);
console.log(`\n🔑 Connexion admin : ${adminEmail} / ${adminPassword}`);
console.log(`🔑 Connexion client démo : client@cayorshop.sn / Client@2026`);
console.log(`🔑 Connexion livreur démo : 770001122 / Livreur@2026\n`);
