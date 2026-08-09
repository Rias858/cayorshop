# 🛍️ CayorShop

**Plateforme e-commerce de produits importés — Thiès, Sénégal**

CayorShop est une application web e-commerce complète (full-stack) permettant la vente en ligne de produits
importés (téléphonie, mode, beauté, maison, bijoux, sport) à destination des clients de Thiès et de sa région.
Le projet a été conçu et développé dans le cadre d'un projet de **Licence Professionnelle**.

> 🎓 Projet académique — démonstration d'une architecture e-commerce complète : catalogue produit, panier,
> commande, paiement mobile (simulation Wave / Orange Money), espace client et back-office administrateur.

---

## ✨ Fonctionnalités

### Espace client (boutique)
- Catalogue produit avec **recherche, filtres (catégorie, prix, coup de cœur) et tri**
- Fiche produit détaillée (stock, origine, produits similaires) avec **prix total dynamique selon la quantité**
- **Avis et notes clients** (5 étoiles) sur chaque produit, modérés par l'administrateur
- **Panier persistant** (localStorage) avec gestion des quantités
- Tunnel de commande (checkout) avec :
  - calcul automatique des **frais de livraison selon la commune** (tarif préférentiel Thiès) et **livraison gratuite** au-delà d'un seuil
  - **sélection de la position exacte de livraison sur une carte interactive** (Leaflet/OpenStreetMap, sans clé API)
  - paiement **Wave ou Orange Money uniquement** (boutique 100% en ligne, pas de paiement à la livraison)
  - application d'un **code de fidélité Teranga Rewards** (réduction, livraison gratuite ou cadeau)
- **Code de confirmation de livraison à 4 chiffres** : communiqué au livreur uniquement à la remise du colis, garantissant une livraison vérifiée
- Suivi de commande public par numéro, avec statut du livreur assigné
- Compte client (inscription / connexion sécurisées), historique de commandes
- **Programme de fidélité "Teranga Rewards"** : points gagnés à chaque commande livrée, 4 paliers avec avantages croissants, catalogue de récompenses échangeables
- Formulaire de contact connecté à une boîte de réception admin
- **Mode clair / sombre**, interface **100% responsive** (mobile, tablette, desktop), balisage SEO (meta tags, JSON-LD, sitemap)

### Espace administrateur (back-office)
- Tableau de bord avec **statistiques en temps réel** (chiffre d'affaires, commandes, ventes des 14 derniers jours, répartition des statuts, meilleures ventes, alertes de stock faible, avis en attente, messages non lus)
- Gestion des **produits** (CRUD complet, upload d'image, mise en avant, activation/désactivation)
- Gestion des **catégories**
- Gestion des **commandes** : changement de statut, suivi du paiement, **assignation d'un livreur**, position GPS de livraison
- **Gestion de l'équipe de livraison** : création de comptes livreurs, suivi de leur position (partage ponctuel), historique de livraisons
- **Modération des avis produits** (approbation / rejet)
- **Boîte de réception des messages de contact**
- **Gestion du programme de fidélité** : catalogue de récompenses, historique des échanges, classement des meilleurs clients
- **Génération d'une carte de remerciement personnalisée imprimable** (à glisser dans le colis avec un ruban)
- Gestion des **clients** (avec palier de fidélité)
- **Paramètres de la boutique** (frais de livraison, numéros marchands Wave/Orange Money...)
- Authentification sécurisée (JWT + bcrypt), **verrouillage de compte après 5 échecs de connexion**

### Espace livreur (portail mobile web)
- Connexion dédiée (téléphone + mot de passe)
- Liste des livraisons assignées avec coordonnées client, adresse, note de livraison
- Appel direct, message WhatsApp et **itinéraire Google Maps** en un clic
- **Partage ponctuel de la position actuelle** (pas de tracking continu, économe en batterie et fiable sur mobile)
- **Confirmation de livraison par code à 4 chiffres** communiqué par le client

---

## 🔒 Sécurité, performance & référencement

CayorShop a été conçu pour un usage réel avec des données clients sensibles :

- **Sécurité** : `helmet` (en-têtes HTTP sécurisés), rate limiting global et renforcé sur les connexions,
  verrouillage de compte après échecs répétés, mots de passe hashés (bcrypt), JWT à durée de vie limitée,
  requêtes SQL paramétrées (protection injection SQL), sanitisation des champs texte libres (protection XSS),
  journal d'audit des tentatives de connexion. Détails dans [`docs/SECURITE.md`](./docs/SECURITE.md).
- **Performance** : compression gzip, mise en cache des images statiques, pagination systématique,
  **découpage de code (code-splitting)** séparant les bundles client / admin / livreur pour un chargement
  initial plus léger côté boutique, index SQL sur les colonnes de recherche fréquente.
- **SEO** : meta tags dynamiques par page (`react-helmet-async`), données structurées JSON-LD (Product,
  Organization), `robots.txt`, `sitemap.xml`, URLs lisibles (slugs).

---

## 🧱 Stack technique

| Couche      | Technologies |
|-------------|--------------|
| Frontend    | React 18, Vite, React Router, TailwindCSS, Recharts, Leaflet/React-Leaflet, react-helmet-async, Lucide Icons |
| Backend     | Node.js, Express, JWT, bcrypt, Multer, Helmet, express-rate-limit, compression |
| Base de données | SQLite (via `better-sqlite3`) — aucun serveur de base de données à installer |
| Cartographie | OpenStreetMap via Leaflet — gratuit, sans clé API |
| Outils      | ESLint, Git |

Le choix de **SQLite** permet de faire tourner l'application intégralement en local, sans dépendance à un
service externe — un atout pour une démonstration ou une soutenance sans connexion internet fiable.

---

## 📁 Structure du projet

```
cayorshop/
├── backend/                 # API REST (Express + SQLite)
│   ├── db/
│   │   ├── database.js      # Connexion + schéma SQL
│   │   └── seed.js          # Données de démonstration (catégories, produits, livreurs, avis...)
│   ├── middleware/           # Auth JWT, upload d'images, sécurité (rate limiting, verrouillage)
│   ├── routes/                # Routes de l'API (produits, commandes, avis, fidélité, livreurs...)
│   ├── utils/                   # Logique métier réutilisable (programme de fidélité)
│   ├── uploads/                  # Images produits/catégories (générées ou uploadées)
│   └── server.js                  # Point d'entrée
│
├── frontend/                 # Application React (Vite)
│   └── src/
│       ├── api/               # Instances Axios (client / admin / livreur)
│       ├── components/        # Composants réutilisables (Navbar, ProductCard, carte...)
│       ├── context/            # Contextes React (Auth, Panier, Thème)
│       ├── pages/               # Pages publiques et client
│       ├── admin/                # Pages et layout de l'espace administrateur
│       ├── deliverer/             # Portail livreur (mobile web)
│       └── utils/                  # Fonctions utilitaires (formatage, liens Maps/WhatsApp...)
│
├── docs/                     # Documentation du projet (cahier des charges, guides, sécurité...)
├── LICENSE
└── README.md
```

---

## 🚀 Installation et démarrage

### Prérequis
- [Node.js](https://nodejs.org/) version 18 ou supérieure
- npm (fourni avec Node.js)

### 1. Cloner le projet
```bash
git clone https://github.com/<votre-utilisateur>/cayorshop.git
cd cayorshop
```

### 2. Configurer et démarrer le backend
```bash
cd backend
npm install
cp .env.example .env       # puis éditez .env si besoin
npm run seed                # crée la base de données et les données de démonstration
npm run dev                  # démarre l'API sur http://localhost:5000
```

### 3. Configurer et démarrer le frontend
Dans un **second terminal** :
```bash
cd frontend
npm install
npm run dev                  # démarre l'application sur http://localhost:5173
```

### 4. Accéder à l'application
- **Boutique** : http://localhost:5173
- **Espace administrateur** : http://localhost:5173/admin/login
- **Espace livreur** : http://localhost:5173/livreur/login

### 🔑 Comptes de démonstration
| Rôle | Identifiant | Mot de passe |
|------|-------|---------------|
| Administrateur | `admin@cayorshop.sn` | `CayorAdmin@2026` |
| Client | `client@cayorshop.sn` | `Client@2026` |
| Livreur | `770001122` | `Livreur@2026` |

*(Identifiants configurables dans `backend/.env` et `backend/db/seed.js`)*

---

## 📦 Build de production

```bash
# Frontend
cd frontend
npm run build      # génère le dossier dist/ prêt à être déployé

# Backend
cd backend
npm start           # démarre le serveur en mode production
```

Pour un déploiement complet, servez le contenu de `frontend/dist` via un serveur statique (Nginx, Vercel,
Netlify...) et déployez `backend/` sur un service Node.js (Render, Railway, VPS...), en configurant les
variables d'environnement (`JWT_SECRET`, `CLIENT_URL`...) en conséquence.

---

## 🎨 Identité visuelle

CayorShop utilise une palette de couleurs originale inspirée du Sénégal :

- **Indigo Nuit** `#1B2A4A` / **Bleu Wax** `#2F4C86` — couleurs primaires
- **Or Sahel** `#E8A33D` — accent (prix, mise en avant)
- **Corail Thiès** `#E0633B` — alertes et promotions
- **Sable** `#F7F3EC` — fond clair

Typographies : *Fraunces* (titres) et *Plus Jakarta Sans* (texte courant).

---

## 🗺️ Pistes d'évolution

- Intégration réelle des API Wave / Orange Money (webhooks de paiement automatisés)
- Notifications par email/SMS lors des changements de statut de commande
- Application mobile dédiée pour les livreurs (tracking GPS continu en arrière-plan)
- Sitemap généré dynamiquement (produits) plutôt que statique
- Multi-vendeurs (marketplace)
- Rendu côté serveur (SSR) pour un référencement encore plus poussé

---

## 📄 Documentation complémentaire

Retrouvez dans le dossier [`docs/`](./docs) :
- Le cahier des charges fonctionnel
- Le guide d'installation détaillé
- Le guide d'utilisation de l'espace administrateur
- Le guide d'utilisation de l'espace livreur
- La documentation d'architecture technique
- La politique de sécurité mise en œuvre
- La note de conception du programme de fidélité et du système de livraison
- Le journal des évolutions (CHANGELOG)

---

## 📜 Licence

Ce projet est distribué sous licence [MIT](./LICENSE).

---

<p align="center">Conçu et développé à Thiès, Sénégal 🇸🇳 — Projet de Licence Professionnelle, 2026</p>
