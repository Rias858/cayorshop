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
  Expédiée → Livrée). Annuler une commande **restitue automatiquement le stock** des produits concernés et
  réactive un éventuel code de fidélité utilisé.
- Mettez à jour le **statut du paiement** une fois le virement Wave/Orange Money reçu et vérifié.
- **Assignez un livreur** à la commande depuis le menu déroulant dédié : la commande passe alors
  automatiquement au statut « Expédiée ». Le livreur retrouve la commande dans son propre portail.
- Le **code de confirmation de livraison** à 4 chiffres est affiché ici à titre informatif — c'est le
  client qui le communique au livreur, jamais l'inverse.
- Cliquez sur **« Carte de remerciement »** pour générer et imprimer une carte personnalisée à glisser
  dans le colis avec votre ruban CayorShop.

## 6. Gestion de l'équipe de livraison

Menu **Livreurs** :
- Créez un compte livreur (nom, téléphone, WhatsApp, véhicule, mot de passe) : il pourra alors se
  connecter à son propre portail sur `/livreur/login`.
- Suivez le nombre de livraisons en cours et complétées par chaque livreur, ainsi que sa dernière
  position partagée (si disponible).
- Les commandes confirmées sans livreur assigné apparaissent automatiquement dans le **hub** du
  portail livreur, visible par toute l'équipe : le premier livreur à l'accepter l'obtient, sans
  intervention de votre part. L'assignation manuelle depuis le détail d'une commande reste possible
  en complément.
- L'onglet **Classement** affiche le nombre de livraisons confirmées par livreur (semaine, mois ou
  depuis toujours), pour suivre et encourager la performance de l'équipe.
- Désactivez un livreur (statut « Inactif ») pour suspendre temporairement son accès sans supprimer
  son historique.

## 7. Modération des avis

Menu **Avis** : chaque avis déposé par un client est d'abord **en attente de modération**. Consultez
la note et le commentaire, puis **approuvez** (il devient visible sur la fiche produit) ou **rejetez**
(par exemple en cas de contenu inapproprié). Vous pouvez aussi supprimer définitivement un avis.

## 8. Messages de contact

Menu **Messages** : tous les messages envoyés depuis la page « Contact » du site apparaissent ici. Un
point rouge signale les messages non lus. Ouvrez un message pour voir son contenu complet, répondre
par email ou téléphone directement, puis marquez-le comme « Traité » une fois pris en charge.

## 9. Programme de fidélité

Menu **Fidélité** :
- Onglet **Récompenses** : gérez le catalogue de récompenses échangeables contre des points (créer,
  modifier, activer/désactiver, supprimer).
- Onglet **Échanges** : consultez l'historique de tous les échanges de points effectués par vos clients,
  avec leur code et son statut d'utilisation.
- Onglet **Meilleurs clients** : identifiez vos clients les plus fidèles, classés par points cumulés à
  vie.

## 10. Gestion des clients

Menu **Clients** : liste de tous les clients inscrits, avec leur palier de fidélité, leur nombre de
commandes et le montant total dépensé — utile pour identifier vos meilleurs clients.

## 11. Paramètres de la boutique

Menu **Paramètres** : ajustez les frais de livraison (Thiès / hors Thiès), le seuil de livraison
gratuite, les **numéros marchands Wave et Orange Money** (affichés au client lors du paiement), les
**horaires d'ouverture** de la boutique (une commande passée hors de ces horaires est signalée « hors
horaires » avec sa date de traitement prévue, dans la liste et le détail des commandes), ainsi
que les informations de contact affichées sur le site public.

## 12. Mode clair / sombre

Le bouton en haut à droite de chaque écran (icône soleil/lune) permet de basculer entre les deux thèmes,
aussi bien côté boutique que côté administration.

## 13. Déconnexion

Cliquez sur l'icône de déconnexion en haut à droite de l'espace administrateur pour clore votre session en
toute sécurité.
