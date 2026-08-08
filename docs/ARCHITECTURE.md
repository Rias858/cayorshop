# Architecture technique — CayorShop

## 1. Vue d'ensemble

CayorShop suit une architecture **client-serveur découplée** (SPA + API REST) :

```
┌─────────────────────┐        HTTP / JSON        ┌──────────────────────┐
│   Frontend (React)   │  ───────────────────────▶ │   Backend (Express)   │
│   Vite + Tailwind     │  ◀─────────────────────── │   API REST + JWT       │
└─────────────────────┘                             └───────────┬──────────┘
                                                                  │
                                                                  ▼
                                                        ┌──────────────────┐
                                                        │  Base SQLite       │
                                                        │  (better-sqlite3)  │
                                                        └──────────────────┘
```

- Le **frontend** est une Single Page Application React qui consomme l'API via Axios.
- Le **backend** expose une API REST stateless sécurisée par JWT.
- La **base de données** SQLite est un simple fichier (`cayorshop.sqlite`), ce qui simplifie le déploiement
  et la sauvegarde (aucun serveur de base de données à administrer).

En développement, Vite proxy les requêtes `/api` et `/uploads` vers le backend (voir `vite.config.js`), ce
qui évite tout problème de CORS en local.

---

## 2. Backend

### 2.1 Organisation des dossiers
```
backend/
├── db/
│   ├── database.js   # Connexion SQLite + définition du schéma (DDL)
│   └── seed.js         # Peuplement de la base avec des données de démonstration
├── middleware/
│   ├── auth.js          # Vérification des JWT (admin / client)
│   └── upload.js         # Configuration Multer pour l'upload d'images
├── routes/
│   ├── auth.routes.js     # Connexion/inscription client et admin
│   ├── products.routes.js  # Catalogue + gestion admin des produits
│   ├── categories.routes.js
│   ├── orders.routes.js     # Checkout, suivi, gestion admin des commandes
│   ├── customers.routes.js
│   ├── dashboard.routes.js   # Statistiques agrégées pour le tableau de bord
│   └── settings.routes.js
├── uploads/                    # Fichiers statiques (images) servis par Express
└── server.js                    # Point d'entrée : middlewares, montage des routes
```

### 2.2 Authentification
Deux espaces d'authentification totalement séparés :
- **Client** : token JWT avec `role: "customer"`, utilisé pour l'historique de commandes et le profil.
- **Administrateur** : token JWT avec `role: "admin"` (ou `super_admin`), requis pour toutes les routes de
  gestion (`/api/products` en écriture, `/api/orders` en lecture globale, `/api/dashboard`, etc.).

Les mots de passe sont hashés avec **bcrypt** (10 rounds) avant stockage ; jamais stockés en clair.

### 2.3 Logique métier notable
- **Transaction de commande** (`orders.routes.js`) : la création d'une commande, l'insertion des lignes de
  commande et la décrémentation du stock sont exécutées dans une **transaction SQLite** (`db.transaction`),
  garantissant l'intégrité des données (tout ou rien) même en cas d'erreur (ex. stock insuffisant).
- **Calcul des frais de livraison** : basé sur la commune renseignée (tarif préférentiel si la commune
  contient "Thiès") et un seuil de livraison gratuite, tous deux configurables via `/api/settings`.
- **Génération des visuels de démonstration** : `seed.js` génère des images SVG placeholder localement
  (dégradés de couleur + libellé), rendant l'application **utilisable hors-ligne** dès l'installation.

---

## 3. Frontend

### 3.1 Organisation des dossiers
```
frontend/src/
├── api/axios.js         # Deux instances Axios (client / admin) avec intercepteurs JWT
├── context/               # État global via React Context API
│   ├── AuthContext.jsx     # Authentification client + admin
│   ├── CartContext.jsx      # Panier (persistant via localStorage)
│   └── ThemeContext.jsx      # Mode clair/sombre (persistant, respecte les préférences système)
├── components/              # Composants UI réutilisables (boutique)
├── pages/                     # Pages de la boutique publique/client
├── admin/                      # Layout + pages de l'espace administrateur
└── utils/format.js              # Fonctions de formatage (prix, dates, libellés de statut)
```

### 3.2 Gestion d'état
Le projet utilise volontairement la **Context API de React** plutôt qu'une librairie tierce (Redux, Zustand) :
la taille de l'application ne justifie pas la complexité additionnelle, et cela facilite la lecture du code
pour un jury académique.

### 3.3 Routage
`react-router-dom` gère deux arborescences de routes distinctes :
- Les routes publiques/client, enveloppées dans un layout `ShopLayout` (Navbar + Footer)
- Les routes d'administration, enveloppées dans `AdminLayout` (barre latérale + navbar admin), protégées par
  `AdminProtectedRoute`

### 3.4 Thématisation (mode clair/sombre)
Implémenté via la stratégie `class` de TailwindCSS (`darkMode: "class"`) : une classe `dark` est ajoutée/retirée
sur `<html>` selon le thème choisi, persistée dans le `localStorage` et initialisée selon la préférence système
de l'utilisateur (`prefers-color-scheme`) à la première visite.

---

## 4. Sécurité

| Aspect | Mesure |
|--------|--------|
| Mots de passe | Hashage bcrypt (jamais stockés en clair) |
| Authentification | JWT signés, expiration configurable (`JWT_EXPIRES_IN`) |
| Séparation des rôles | Middlewares `requireAdmin` / `requireCustomer` distincts |
| Upload de fichiers | Restriction des types de fichiers et de la taille (5 Mo max) via Multer |
| Injections SQL | Requêtes paramétrées systématiques (`better-sqlite3` prepared statements) |
| CORS | Restreint à l'origine du frontend en production (`CLIENT_URL`) |

---

## 5. Choix technologiques justifiés

- **SQLite (`better-sqlite3`)** plutôt que MySQL/PostgreSQL : simplicité de déploiement (fichier unique),
  aucune dépendance externe, largement suffisant pour le volume de données d'une boutique régionale, et
  idéal pour une démonstration académique sans infrastructure serveur.
- **React + Vite** plutôt que Create React App : temps de démarrage et de build nettement plus rapides,
  standard actuel de l'écosystème React.
- **TailwindCSS** : permet une mise en œuvre rapide d'un design system cohérent (tokens de couleurs,
  typographies) sans écrire de CSS custom volumineux.
- **JWT stateless** plutôt que sessions serveur : simplifie le passage à l'échelle horizontal et découple
  totalement le frontend du backend.
