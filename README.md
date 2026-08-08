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
- Fiche produit détaillée (stock, origine, produits similaires)
- **Panier persistant** (localStorage) avec gestion des quantités
- Tunnel de commande (checkout) avec calcul automatique des **frais de livraison selon la commune**
  (tarif préférentiel pour Thiès) et **livraison gratuite** au-delà d'un seuil configurable
- Paiement : **à la livraison**, **Wave** ou **Orange Money** (simulation, prête à être connectée à une
  vraie API de paiement mobile)
- Compte client (inscription / connexion), historique et **suivi de commande public par numéro**
- **Mode clair / sombre**, interface **100% responsive** (mobile, tablette, desktop)

### Espace administrateur (back-office)
- Tableau de bord avec **statistiques en temps réel** (chiffre d'affaires, commandes, ventes des 14 derniers
  jours, répartition des statuts, meilleures ventes, alertes de stock faible)
- Gestion des **produits** (CRUD complet, upload d'image, mise en avant, activation/désactivation)
- Gestion des **catégories**
- Gestion des **commandes** (changement de statut, suivi du paiement)
- Gestion des **clients**
- **Paramètres de la boutique** (frais de livraison, informations de contact...)
- Authentification sécurisée (JWT + mots de passe hashés avec bcrypt)

---

## 🧱 Stack technique

| Couche      | Technologies |
|-------------|--------------|
| Frontend    | React 18, Vite, React Router, TailwindCSS, Recharts, Lucide Icons |
| Backend     | Node.js, Express, JWT, bcrypt, Multer |
| Base de données | SQLite (via `better-sqlite3`) — aucun serveur de base de données à installer |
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
│   │   └── seed.js          # Données de démonstration (catégories, produits, admin...)
│   ├── middleware/           # Auth JWT, upload d'images
│   ├── routes/                # Routes de l'API (produits, commandes, auth...)
│   ├── uploads/               # Images produits/catégories (générées ou uploadées)
│   └── server.js              # Point d'entrée
│
├── frontend/                 # Application React (Vite)
│   └── src/
│       ├── api/               # Instances Axios (client / admin)
│       ├── components/        # Composants réutilisables (Navbar, ProductCard...)
│       ├── context/            # Contextes React (Auth, Panier, Thème)
│       ├── pages/               # Pages publiques et client
│       ├── admin/                # Pages et layout de l'espace administrateur
│       └── utils/                 # Fonctions utilitaires (formatage...)
│
├── docs/                     # Documentation du projet (cahier des charges, guides...)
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

### 🔑 Comptes de démonstration
| Rôle | Email | Mot de passe |
|------|-------|---------------|
| Administrateur | `admin@cayorshop.sn` | `CayorAdmin@2026` |
| Client | `client@cayorshop.sn` | `Client@2026` |

*(Identifiants configurables dans `backend/.env`)*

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

- Intégration réelle des API Wave / Orange Money
- Avis et notation des produits
- Notifications par email/SMS lors des changements de statut de commande
- Multi-vendeurs (marketplace)
- Application mobile (React Native)

---

## 📄 Documentation complémentaire

Retrouvez dans le dossier [`docs/`](./docs) :
- Le cahier des charges fonctionnel
- Le guide d'installation détaillé
- Le guide d'utilisation de l'espace administrateur
- La documentation d'architecture technique

---

## 📜 Licence

Ce projet est distribué sous licence [MIT](./LICENSE).

---

<p align="center">Conçu et développé à Thiès, Sénégal 🇸🇳 — Projet de Licence Professionnelle, 2026</p>
