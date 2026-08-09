# Guide d'installation — CayorShop

Ce guide détaille l'installation complète du projet sur un poste local, pour développement ou pour
démonstration (soutenance).

## 1. Prérequis

- **Node.js** version 18 ou supérieure ([télécharger](https://nodejs.org/))
- **npm** (installé automatiquement avec Node.js)
- **Git** (pour cloner le dépôt)
- Un terminal (deux fenêtres seront utilisées : une pour le backend, une pour le frontend)

Vérifiez votre version de Node.js :
```bash
node -v   # doit afficher v18.x.x ou supérieur
```

---

## 2. Récupération du projet

```bash
git clone https://github.com/<votre-utilisateur>/cayorshop.git
cd cayorshop
```

---

## 3. Installation du backend (API)

```bash
cd backend
npm install
```

Créez votre fichier de configuration à partir du modèle fourni :
```bash
cp .env.example .env
```

Vous pouvez éditer `.env` pour personnaliser (facultatif) :
- `PORT` — port d'écoute de l'API (5000 par défaut)
- `JWT_SECRET` — clé secrète de signature des tokens (**à changer en production**)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — identifiants du compte administrateur créé lors du seed

Initialisez la base de données avec un jeu de données de démonstration :
```bash
npm run seed
```

Cette commande crée le fichier `db/cayorshop.sqlite`, y insère 6 catégories, 24 produits, un compte
administrateur et un compte client de démonstration, et génère des visuels placeholder (aucune connexion
internet requise).

Démarrez le serveur :
```bash
npm run dev
```

Le serveur démarre sur **http://localhost:5000**. Vérifiez son bon fonctionnement :
```bash
curl http://localhost:5000/api/health
```

---

## 4. Installation du frontend

Dans un **nouveau terminal**, depuis la racine du projet :
```bash
cd frontend
npm install
npm run dev
```

L'application est accessible sur **http://localhost:5173**.

> En développement, Vite redirige automatiquement les appels `/api` et `/uploads` vers le backend
> (`http://localhost:5000`) — aucune configuration CORS supplémentaire n'est nécessaire.

---

## 5. Accès à l'application

| Espace | URL | Identifiants |
|--------|-----|----------------|
| Boutique | http://localhost:5173 | — |
| Espace client | http://localhost:5173/connexion | `client@cayorshop.sn` / `Client@2026` |
| Administration | http://localhost:5173/admin/login | `admin@cayorshop.sn` / `CayorAdmin@2026` |
| Espace livreur | http://localhost:5173/livreur/login | `770001122` / `Livreur@2026` |

---

## 6. Réinitialiser les données de démonstration

À tout moment, pour repartir d'une base propre :
```bash
cd backend
npm run seed
```

⚠️ Cette commande **efface** toutes les données existantes (commandes, produits modifiés, comptes créés) et
recrée le jeu de données initial.

---

## 7. Build de production

### Frontend
```bash
cd frontend
npm run build
```
Le dossier `frontend/dist` contient les fichiers statiques prêts à être déployés sur n'importe quel
hébergeur statique (Nginx, Vercel, Netlify, GitHub Pages avec adaptation du routage...).

Prévisualiser le build localement :
```bash
npm run preview
```

### Backend
```bash
cd backend
npm start
```
Pour un déploiement, pensez à :
- définir `NODE_ENV=production`
- définir `CLIENT_URL` avec l'URL réelle du frontend déployé (pour le CORS)
- changer `JWT_SECRET` par une valeur forte et secrète
- servir le dossier `uploads/` de façon persistante (ou migrer vers un stockage objet type S3)

---

## 8. Dépannage

| Problème | Solution |
|----------|----------|
| `EADDRINUSE` au démarrage du backend | Le port 5000 est déjà utilisé : changez `PORT` dans `.env` |
| Page blanche sur le frontend | Vérifiez que le backend tourne bien et que `npm install` a réussi sans erreur |
| Erreur `better-sqlite3` à l'installation | Assurez-vous d'utiliser Node.js 18+ et réessayez `npm install` |
| Images non affichées | Relancez `npm run seed` pour régénérer les visuels placeholder |
| Connexion admin refusée | Vérifiez les identifiants dans `.env` et relancez `npm run seed` si modifiés après coup |
