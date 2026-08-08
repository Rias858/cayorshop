# Guide d'utilisation — Espace administrateur CayorShop

Ce guide s'adresse au gestionnaire de la boutique CayorShop et présente les fonctionnalités du back-office.

## 1. Connexion

Rendez-vous sur `/admin/login` et connectez-vous avec vos identifiants administrateur
(par défaut : `admin@cayorshop.sn` / `CayorAdmin@2026`, modifiables dans `backend/.env` avant le premier
`npm run seed`).

## 2. Tableau de bord

Le tableau de bord (page d'accueil de l'admin) affiche en un coup d'œil :
- Le **chiffre d'affaires total**, le **nombre de commandes**, les **commandes en attente**, le **nombre de
  produits actifs** et le **nombre de clients**
- Un **graphique des ventes** des 14 derniers jours
- La **répartition des commandes par statut**
- La liste des **commandes récentes**
- Les **produits en stock faible** (5 unités ou moins)
- Le **classement des meilleures ventes**

## 3. Gestion des produits

Menu **Produits** :
- **Ajouter un produit** : renseignez nom, description, prix (et prix barré optionnel pour afficher une
  promotion), stock, catégorie, pays d'origine, puis importez une image. Cochez « Mettre en avant » pour
  qu'il apparaisse dans les coups de cœur de la page d'accueil.
- **Modifier un produit** : cliquez sur l'icône crayon dans la liste.
- **Désactiver un produit** sans le supprimer : passez son statut à « Inactif » (il ne sera plus visible en
  boutique mais reste conservé dans l'historique des commandes passées).
- **Supprimer un produit** : icône corbeille (action irréversible).

## 4. Gestion des catégories

Menu **Catégories** : création, modification et suppression des catégories du catalogue. Une catégorie ne
peut être supprimée que si aucun produit ne lui est encore rattaché (déplacez ou supprimez d'abord ses
produits).

## 5. Gestion des commandes

Menu **Commandes** :
- Filtrez par statut (En attente, Confirmée, Expédiée, Livrée, Annulée) ou recherchez par numéro, nom ou
  téléphone client.
- Ouvrez une commande pour voir le détail des articles, les informations de livraison et de paiement.
- **Faites progresser le statut** de la commande au fil de son traitement (ex : En attente → Confirmée →
  Expédiée → Livrée). Annuler une commande **restitue automatiquement le stock** des produits concernés.
- Mettez à jour le **statut du paiement** (utile pour les paiements Wave/Orange Money à confirmer
  manuellement après réception).

## 6. Gestion des clients

Menu **Clients** : liste de tous les clients inscrits, avec leur nombre de commandes et le montant total
dépensé — utile pour identifier vos meilleurs clients.

## 7. Paramètres de la boutique

Menu **Paramètres** : ajustez les frais de livraison (Thiès / hors Thiès), le seuil de livraison gratuite,
ainsi que les informations de contact affichées sur le site public.

## 8. Mode clair / sombre

Le bouton en haut à droite de chaque écran (icône soleil/lune) permet de basculer entre les deux thèmes,
aussi bien côté boutique que côté administration.

## 9. Déconnexion

Cliquez sur l'icône de déconnexion en haut à droite de l'espace administrateur pour clore votre session en
toute sécurité.
