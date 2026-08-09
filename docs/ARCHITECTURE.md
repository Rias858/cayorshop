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
│   ├── auth.js           # Vérification des JWT (admin / client / livreur)
│   ├── upload.js           # Configuration Multer pour l'upload d'images
│   └── security.js          # Rate limiting, verrouillage de compte, sanitisation, audit
├── utils/
│   └── loyalty.js             # Logique du programme de fidélité (paliers, points, échanges)
├── routes/
│   ├── auth.routes.js     # Connexion/inscription client, admin et livreur
│   ├── products.routes.js  # Catalogue + gestion admin des produits
│   ├── categories.routes.js
│   ├── orders.routes.js     # Checkout, suivi, gestion admin, assignation livreur
│   ├── deliverers.routes.js  # CRUD livreurs (admin) + portail livreur
│   ├── reviews.routes.js      # Avis produits (dépôt client + modération admin)
│   ├── contact.routes.js       # Messages de contact (envoi + boîte de réception admin)
│   ├── loyalty.routes.js        # Programme de fidélité (client + gestion admin)
│   ├── customers.routes.js
│   ├── dashboard.routes.js       # Statistiques agrégées pour le tableau de bord
│   └── settings.routes.js
├── uploads/                    # Fichiers statiques (images) servis par Express
└── server.js                    # Point d'entrée : middlewares, montage des routes
```

### 2.2 Authentification
Trois espaces d'authentification totalement séparés :
- **Client** : token JWT avec `role: "customer"`, utilisé pour l'historique de commandes, le profil et
  la fidélité.
- **Livreur** : token JWT avec `role: "deliverer"`, limité aux commandes qui lui sont assignées.
- **Administrateur** : token JWT avec `role: "admin"` (ou `super_admin`), requis pour toutes les routes de
  gestion (`/api/products` en écriture, `/api/orders` en lecture globale, `/api/dashboard`, etc.).

Les mots de passe sont hashés avec **bcrypt** (10 rounds) avant stockage ; jamais stockés en clair. Un
compte (quel que soit son rôle) est **verrouillé 15 minutes après 5 échecs de connexion consécutifs**
(voir `docs/SECURITE.md` pour le détail des mesures de sécurité).

### 2.3 Logique métier notable
- **Transaction de commande** (`orders.routes.js`) : la création d'une commande, l'insertion des lignes de
  commande, la décrémentation du stock et l'application d'un éventuel code de fidélité sont exécutées dans
  une **transaction SQLite** (`db.transaction`), garantissant l'intégrité des données (tout ou rien) même
  en cas d'erreur (ex. stock insuffisant, code de fidélité invalide).
- **Calcul des frais de livraison** : basé sur la commune renseignée (tarif préférentiel si la commune
  contient "Thiès") et un seuil de livraison gratuite, tous deux configurables via `/api/settings`.
- **Code de confirmation de livraison** : généré aléatoirement (4 chiffres) à la création de chaque
  commande, connu uniquement du client, requis pour que le livreur puisse marquer la commande comme
  livrée (`deliverers.routes.js`, route `PUT /me/orders/:id/confirm`).
- **Crédit des points de fidélité** (`utils/loyalty.js`, fonction `creditOrderPoints`) : idempotent,
  déclenché uniquement lorsqu'une commande passe au statut « livrée » (par l'admin ou via la confirmation
  du livreur), jamais à la simple création de la commande.
- **Génération des visuels de démonstration** : `seed.js` génère des images SVG placeholder localement
  (dégradés de couleur + libellé), rendant l'application **utilisable hors-ligne** dès l'installation.

---

## 3. Frontend

### 3.1 Organisation des dossiers
```
frontend/src/
├── api/axios.js         # Trois instances Axios (client / admin / livreur) avec intercepteurs JWT
├── context/               # État global via React Context API
│   ├── AuthContext.jsx     # Authentification client + admin + livreur
│   ├── CartContext.jsx      # Panier (persistant via localStorage)
│   └── ThemeContext.jsx      # Mode clair/sombre (persistant, respecte les préférences système)
├── components/              # Composants UI réutilisables (boutique)
│   ├── LocationPicker.jsx     # Sélecteur de position GPS sur carte Leaflet/OpenStreetMap
│   └── ProductReviews.jsx      # Affichage + dépôt d'avis produit
├── pages/                     # Pages de la boutique publique/client
├── admin/                      # Layout + pages de l'espace administrateur
├── deliverer/                    # Portail livreur (mobile web)
└── utils/format.js                # Fonctions de formatage (prix, dates, libellés, liens Maps/WhatsApp)
```

### 3.2 Découpage de code (code-splitting)
Les espaces `admin/` et `deliverer/` sont chargés paresseusement via `React.lazy` + `Suspense`
(`App.jsx`). Un visiteur de la boutique ne télécharge donc jamais le code de l'administration (qui
inclut des librairies lourdes comme Recharts) ni celui du portail livreur — seul le nécessaire à la
navigation courante est chargé, ce qui réduit sensiblement le temps de chargement initial perçu par
la majorité des utilisateurs (les clients).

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
- **Leaflet + OpenStreetMap** plutôt que Google Maps : aucune clé API ni facturation au volume, suffisant
  pour l'usage (sélection d'un point de livraison), cohérent avec une boutique indépendante à budget
  maîtrisé. Voir `docs/FIDELITE_ET_LIVRAISON.md` pour la discussion complète du choix face à un tracking
  GPS continu du livreur.

## 6. Sécurité et performance

Le détail des mesures de sécurité (rate limiting, verrouillage de compte, sanitisation, audit...) est
documenté dans [`docs/SECURITE.md`](./SECURITE.md). Les optimisations de performance (découpage de code,
compression, mise en cache, index SQL) sont résumées dans [`docs/CHANGELOG.md`](./CHANGELOG.md).
