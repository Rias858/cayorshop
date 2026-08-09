# Politique de sécurité — CayorShop

CayorShop manipule des données personnelles sensibles (noms, téléphones, adresses de livraison,
mots de passe). Ce document détaille les mesures de sécurité mises en œuvre et les justifie.

## 1. Authentification et gestion des sessions

- **Hashage des mots de passe** : bcrypt (10 rounds), jamais de stockage en clair, pour les trois
  types de comptes (administrateurs, clients, livreurs).
- **Jetons JWT à durée de vie limitée** (7 jours par défaut, configurable via `JWT_EXPIRES_IN`),
  signés avec une clé secrète (`JWT_SECRET`) qui doit être une chaîne longue et aléatoire en
  production — jamais la valeur par défaut fournie en développement.
- **Séparation stricte des rôles** : trois espaces d'authentification indépendants (admin, client,
  livreur), chacun avec son propre token et ses propres middlewares de vérification
  (`requireAdmin`, `requireCustomer`, `requireDeliverer`). Un token client ne peut jamais accéder
  aux routes d'administration, et inversement.
- **Verrouillage de compte après échecs répétés** : après 5 tentatives de connexion échouées,
  le compte (admin, client ou livreur) est verrouillé pendant 15 minutes. Ce mécanisme protège
  contre les attaques par force brute même en cas de contournement du rate limiting réseau
  (`backend/middleware/security.js`).
- **Journal d'audit des connexions** (`auth_audit_log`) : chaque tentative de connexion (réussie
  ou non) est journalisée avec son horodatage et son adresse IP, permettant une investigation en
  cas d'activité suspecte.

## 2. Protection contre les abus de trafic (rate limiting)

Mis en œuvre avec `express-rate-limit` :

| Portée | Limite | Objectif |
|--------|--------|----------|
| API globale | 400 req / 15 min / IP | Absorber les pics de trafic anormaux |
| Connexion (admin/client/livreur) | 8 tentatives / 15 min / IP | Ralentir le brute-force de mots de passe |
| Création de ressources (inscription, avis, contact) | 20 / heure / IP | Limiter le spam automatisé |
| Création de commandes | 15 / heure / IP | Limiter les commandes frauduleuses en rafale |

## 3. Protection des données en transit et au repos

- **En-têtes de sécurité HTTP** via `helmet` (protection contre le sniffing MIME, le clickjacking,
  etc.).
- **CORS restreint** : en production, seule l'origine définie dans `CLIENT_URL` peut appeler l'API
  (le `*` par défaut n'est utilisé qu'en développement local).
- **Requêtes SQL paramétrées** (prepared statements de `better-sqlite3`) sur l'intégralité des
  routes : élimine structurellement le risque d'injection SQL, quelle que soit l'entrée utilisateur.
- **Sanitisation des champs texte libres** (avis, messages de contact, notes de commande, noms...)
  via `sanitizeText()` : suppression des balises HTML/scripts avant stockage, limitant le risque de
  XSS stocké.
- **Upload de fichiers restreint** : extensions autorisées limitées (images), taille maximale de
  5 Mo, noms de fichiers générés aléatoirement (UUID) pour éviter l'écrasement ou l'exécution de
  fichiers malveillants.
- **Gestion des erreurs sans fuite d'information** : en production (`NODE_ENV=production`), la pile
  d'erreur (stack trace) n'est jamais renvoyée au client.

## 4. Intégrité des transactions métier

- Les opérations critiques (création de commande, décrément de stock, application d'un code de
  fidélité) sont exécutées dans des **transactions SQLite** (`db.transaction`) : en cas d'erreur à
  n'importe quelle étape, l'ensemble est annulé, évitant les incohérences (ex. stock décrémenté sans
  commande enregistrée).
- Le **code de confirmation de livraison à 4 chiffres** constitue une mesure de sécurité métier :
  il empêche qu'un livreur déclare une commande comme livrée sans que le client l'ait physiquement
  reçue, protégeant à la fois le client et l'entreprise contre la fraude.

## 5. Recommandations pour un déploiement en production

Ce projet étant un support académique, certains éléments sont à renforcer avant une mise en
production réelle :

- Servir l'application exclusivement en **HTTPS** (via un reverse-proxy Nginx + certificat Let's
  Encrypt, ou l'hébergeur choisi).
- Générer un `JWT_SECRET` fort (au moins 32 octets aléatoires) et le stocker dans un gestionnaire de
  secrets plutôt qu'en clair dans `.env`.
- Mettre en place une sauvegarde régulière et automatisée du fichier `cayorshop.sqlite`.
- Envisager une bascule vers PostgreSQL si le volume de commandes concurrentes devient important
  (SQLite reste mono-écrivain, voir `docs/ARCHITECTURE.md`).
- Ajouter une vérification d'email à l'inscription client pour limiter la création de faux comptes.
