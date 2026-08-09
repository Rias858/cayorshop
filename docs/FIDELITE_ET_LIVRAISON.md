# Notes de conception — Fidélité & Livraison

Ce document explique les choix effectués pour deux fonctionnalités structurantes du projet, utiles
à présenter et défendre devant le jury.

## 1. Suivi de livraison : pourquoi un pin sur carte plutôt qu'un tracking GPS continu ?

Deux approches étaient envisageables pour géolocaliser une livraison :

1. **Tracking GPS continu du livreur**, affiché en temps réel sur une carte (à la Uber/Yango).
2. **Position exacte de livraison choisie par le client** sur une carte, au moment de la commande.

**Choix retenu : l'option 2, complétée par un partage ponctuel de position côté livreur.**

Justification :
- Un tracking continu nécessite que le livreur garde une page web ouverte en premier plan sur son
  téléphone en permanence — ce que les navigateurs mobiles limitent fortement dès que l'écran
  s'éteint ou que l'application passe en arrière-plan (contrairement à une app native avec service
  de localisation dédié). Le résultat serait un tracking peu fiable et très consommateur de batterie.
- La position de livraison choisie par le client est, elle, **toujours disponible et fiable** : elle
  ne dépend d'aucune connexion active au moment de la livraison. Combinée à un lien direct vers
  Google Maps/Waze, elle offre une navigation au moins aussi précise qu'un tracking en temps réel,
  pour un coût de développement et d'infrastructure très inférieur.
- Le **partage ponctuel de position** (bouton "Partager ma position" dans le portail livreur) offre
  un compromis pratique : l'administrateur peut voir où en est un livreur sans exiger une
  connexion permanente.

Cette approche utilise **Leaflet + OpenStreetMap**, une solution open-source et gratuite, évitant
toute dépendance à une clé API payante (Google Maps Platform facture au-delà d'un certain volume
d'appels), ce qui est cohérent avec un projet de boutique en ligne indépendante à budget maîtrisé.

## 2. Le code de confirmation de livraison

Problème posé : comment un client confirme-t-il la réception de son colis, de façon fiable, sans
compter uniquement sur la parole du livreur (qui pourrait déclarer une livraison non effectuée) ni
uniquement sur celle du client (qui pourrait nier avoir reçu son colis) ?

**Solution retenue** : un code à 4 chiffres est généré automatiquement à la création de la commande
et communiqué uniquement au client (sur sa page de confirmation et de suivi). Le livreur doit
obtenir ce code oralement auprès du client au moment de la remise, et le saisir dans son portail
pour marquer la commande comme livrée. Sans le bon code, le statut ne peut pas passer à "Livrée".

Cette approche, simple à mettre en œuvre, apporte une garantie raisonnable d'un accord mutuel sur la
livraison effective, sans nécessiter de signature électronique ni de photo de preuve (qui
resteraient de bonnes pistes d'amélioration future).

## 3. Suppression du paiement à la livraison

CayorShop étant une boutique **strictement en ligne**, sans point de retrait physique, le paiement à
la livraison (COD) impliquerait que le livreur manipule de l'argent liquide pour le compte du
commerçant — avec un risque de non-reversement difficile à contrôler sans present physique du
commerçant à chaque livraison. Le choix a donc été fait de **n'accepter que les paiements mobiles
(Wave, Orange Money)**, réglés par le client avant l'expédition, ce qui élimine ce risque
opérationnel et correspond aux usages courants au Sénégal.

## 4. Le programme de fidélité "Teranga Rewards"

*Teranga* désigne l'hospitalité sénégalaise — un nom volontairement ancré localement plutôt qu'un
anglicisme générique, cohérent avec le positionnement de CayorShop.

### Principe
- **1 point Teranga gagné pour 100 FCFA dépensés** (hors frais de livraison), crédité **seulement
  à la livraison confirmée** (pas à la commande) : cela évite de récompenser des commandes annulées
  et incite le client à confirmer la réception avec son code.
- **4 paliers progressifs** (Découverte, Complice, Ambassadeur, Légende du Cayor), calculés sur les
  points cumulés à vie (jamais décrémentés), débloquant des avantages croissants (réduction de
  livraison, livraison gratuite abaissée, cadeau d'anniversaire...).
- **Catalogue de récompenses échangeables** contre les points disponibles (qui, eux, diminuent à
  l'échange) : réductions en FCFA, livraison gratuite, ou cadeau surprise. Chaque échange génère un
  code unique que le client peut appliquer à sa prochaine commande.

### Pourquoi ce design plutôt qu'un simple pourcentage de cashback ?
- Le système à paliers crée un objectif progressif motivant (proche des programmes "gamifiés"),
  plus engageant qu'une remise fixe.
- Distinguer points cumulés à vie (palier) et points disponibles (échange) permet de récompenser
  la fidélité dans la durée sans "punir" un client qui vient d'échanger ses points.

### La carte de remerciement + ruban
En complément du programme numérique, l'administrateur peut générer depuis le back-office une
**carte de remerciement imprimable et personnalisée** (nom du client, palier de fidélité, points
gagnés) à glisser dans le colis aux côtés d'un ruban physique. C'est une différenciation
volontairement "à taille humaine" par rapport aux grandes plateformes (Jumia, etc.), qui n'offrent
pas ce type d'attention — un axe de positionnement commercial autant que technique.
