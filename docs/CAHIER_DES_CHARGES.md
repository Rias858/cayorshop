# Cahier des charges fonctionnel — CayorShop

## 1. Contexte et objectifs

### 1.1 Contexte
La région de Thiès connaît une forte demande de produits importés (électronique, mode, cosmétique, articles
ménagers) que les commerçants locaux vendent traditionnellement en boutique physique ou via des réseaux
sociaux peu structurés (WhatsApp, Facebook). Ce mode de vente présente des limites : absence de catalogue
centralisé, gestion manuelle des stocks et des commandes, pas de traçabilité, expérience client peu fiable.

### 1.2 Objectifs du projet
Concevoir et développer **CayorShop**, une plateforme e-commerce complète permettant :
- à des commerçants de la région de Thiès de **présenter et vendre en ligne** leurs produits importés ;
- aux clients de **parcourir un catalogue structuré**, **passer commande** et **suivre leur livraison** ;
- à l'administrateur de **gérer l'intégralité de l'activité** (produits, stocks, commandes, clients) depuis
  un back-office dédié.

### 1.3 Périmètre
Le projet couvre le développement d'une application web complète (frontend + backend + base de données),
sans intégration de paiement réel (simulation des méthodes de paiement mobile locales), le périmètre pouvant
être étendu en phase de production.

---

## 2. Acteurs du système

| Acteur | Description |
|--------|--------------|
| **Visiteur** | Utilisateur non connecté parcourant le catalogue |
| **Client** | Utilisateur inscrit, pouvant commander, déposer des avis et suivre ses commandes |
| **Livreur** | Membre de l'équipe logistique, gère ses livraisons assignées depuis un portail dédié |
| **Administrateur** | Gestionnaire de la boutique disposant d'un accès complet au back-office |

---

## 3. Exigences fonctionnelles

### 3.1 Gestion du catalogue
- RF01 — Le système doit permettre d'organiser les produits par catégories
- RF02 — Le système doit permettre la recherche de produits par mot-clé
- RF03 — Le système doit permettre le filtrage par catégorie, fourchette de prix et produits mis en avant
- RF04 — Le système doit permettre le tri des résultats (prix, nom, date d'ajout)
- RF05 — Chaque produit doit afficher : nom, description, prix, prix barré (optionnel), stock, origine,
  image, catégorie

### 3.2 Panier et commande
- RF06 — Le visiteur doit pouvoir ajouter des produits au panier sans être connecté
- RF07 — Le panier doit être conservé entre les sessions (persistance locale)
- RF08 — Le système doit calculer automatiquement les frais de livraison selon la commune de livraison
- RF09 — Le système doit proposer la livraison gratuite au-delà d'un seuil configurable
- RF10 — Le client doit pouvoir choisir un mode de paiement : à la livraison, Wave ou Orange Money
- RF11 — Le système doit décrémenter le stock des produits à la validation de la commande
- RF12 — Le système doit générer un numéro de commande unique
- RF13 — Un client (connecté ou non) doit pouvoir suivre sa commande via ce numéro

### 3.3 Compte client
- RF14 — Un visiteur doit pouvoir créer un compte (nom, email, téléphone, mot de passe)
- RF15 — Un client doit pouvoir se connecter / se déconnecter
- RF16 — Un client doit pouvoir modifier ses informations personnelles
- RF17 — Un client doit pouvoir consulter l'historique de ses commandes

### 3.4 Administration
- RF18 — L'administrateur doit disposer d'un tableau de bord avec indicateurs clés (CA, commandes, stock)
- RF19 — L'administrateur doit pouvoir créer, modifier, supprimer des produits et des catégories
- RF20 — L'administrateur doit pouvoir uploader une image pour chaque produit
- RF21 — L'administrateur doit pouvoir consulter et modifier le statut de chaque commande
- RF22 — L'administrateur doit pouvoir consulter la liste des clients et leur historique
- RF23 — L'administrateur doit pouvoir configurer les paramètres de la boutique (frais de livraison...)

### 3.5 Interface
- RF24 — L'interface doit être responsive (mobile, tablette, desktop)
- RF25 — L'interface doit proposer un mode clair et un mode sombre
- RF26 — L'interface doit être intégralement en français

### 3.6 Avis et engagement client
- RF27 — Un client connecté doit pouvoir déposer un avis noté (1 à 5) avec commentaire sur un produit
- RF28 — Les avis doivent être modérés par un administrateur avant publication
- RF29 — La note moyenne d'un produit doit être affichée sur sa fiche et dans les listes
- RF30 — Un visiteur doit pouvoir envoyer un message via un formulaire de contact
- RF31 — L'administrateur doit pouvoir consulter et traiter les messages de contact reçus

### 3.7 Livraison et logistique
- RF32 — Le client doit pouvoir préciser sa position exacte de livraison sur une carte interactive
- RF33 — L'administrateur doit pouvoir enregistrer des comptes livreurs et leur assigner des commandes
- RF34 — Un livreur doit disposer d'un accès dédié listant ses livraisons assignées avec les
  coordonnées du client et un itinéraire
- RF35 — La livraison d'une commande doit être confirmée via un code communiqué exclusivement par le
  client au livreur
- RF36 — Un livreur doit pouvoir partager ponctuellement sa position géographique actuelle

### 3.8 Fidélisation
- RF37 — Un client doit gagner des points de fidélité proportionnels au montant de chaque commande
  livrée et confirmée
- RF38 — Le système doit attribuer un palier de fidélité selon les points cumulés à vie du client
- RF39 — Un client doit pouvoir échanger ses points contre une récompense du catalogue
- RF40 — Un code de récompense échangé doit pouvoir être appliqué lors d'une commande ultérieure
- RF41 — L'administrateur doit pouvoir générer une carte de remerciement personnalisée imprimable
  pour chaque commande

### 3.9 Paiement
- RF42 — Seuls les paiements par Wave et Orange Money sont acceptés (pas de paiement à la livraison)
- RF43 — Les informations de paiement (numéros marchands) doivent être communiquées au client après
  validation de sa commande

---

## 4. Exigences non fonctionnelles

| Catégorie | Exigence |
|-----------|----------|
| Sécurité | Mots de passe hashés (bcrypt), authentification par jeton (JWT), séparation des accès client/admin/livreur, verrouillage de compte après échecs répétés, rate limiting, sanitisation des entrées, en-têtes HTTP sécurisés (helmet) |
| Performance | Temps de réponse API < 300 ms en conditions normales, pagination des listes, compression HTTP, découpage de code (code-splitting) |
| Référencement | Meta tags dynamiques, données structurées JSON-LD, sitemap et robots.txt |
| Ergonomie | Navigation intuitive, retours visuels clairs (chargement, erreurs, confirmations) |
| Portabilité | Fonctionne sur les navigateurs modernes (Chrome, Firefox, Edge, Safari) et sur mobile |
| Maintenabilité | Code structuré en modules, séparation claire frontend/backend, documentation fournie |
| Disponibilité hors-ligne | Fonctionne en environnement local sans connexion internet (démonstration) |

---

## 5. Contraintes

- Application développée avec des technologies open-source, sans coût de licence
- Base de données locale (SQLite) pour faciliter le déploiement et la démonstration
- Devise utilisée : Franc CFA (XOF/FCFA)
- Zone de livraison prioritaire : Thiès et sa région

---

## 6. Modèle de données (synthèse)

Les entités principales du système sont : **Catégorie**, **Produit**, **Client**, **Administrateur**,
**Livreur**, **Commande** et **Ligne de commande** (`order_items`), ainsi que **Avis** (`reviews`),
**Message de contact** (`contact_messages`) et les entités du programme de fidélité
(**Récompense**, **Échange**, **Grand livre de points**), reliées comme suit :

- Une **catégorie** contient plusieurs **produits** (1,n)
- Un **client** peut passer plusieurs **commandes** (1,n) et déposer plusieurs **avis** (1,n)
- Une **commande** contient plusieurs **lignes de commande**, chacune référençant un **produit** (n,n)
- Une **commande** peut être assignée à un **livreur** (n,1)
- Un **client** peut échanger ses points contre plusieurs **récompenses** du catalogue (1,n)

Le détail du schéma SQL est disponible dans `backend/db/database.js`.

---

## 7. Livrables

1. Code source complet (frontend + backend), versionné sur Git/GitHub
2. Base de données pré-remplie avec un jeu de données de démonstration
3. Documentation technique et fonctionnelle (présent dossier `docs/`)
4. Guide d'installation et de déploiement
