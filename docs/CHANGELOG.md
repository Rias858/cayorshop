# Journal des évolutions — CayorShop

## v2.0 — Fidélité, livraison, sécurité renforcée

### Ajouts fonctionnels
- **Avis produits** : dépôt d'avis (1 à 5 étoiles + commentaire) par les clients connectés,
  modération admin (approbation/rejet), note moyenne affichée sur les fiches et cartes produit.
- **Messages de contact persistés** : le formulaire de contact enregistre désormais réellement les
  messages, consultables et traitables depuis une boîte de réception admin.
- **Gestion des livreurs** : création de comptes livreurs, assignation d'une commande à un livreur,
  portail livreur mobile web dédié (appel, WhatsApp, itinéraire), partage ponctuel de position.
- **Code de confirmation de livraison** à 4 chiffres, généré automatiquement, garantissant une
  livraison vérifiée par les deux parties.
- **Position de livraison sur carte interactive** (Leaflet/OpenStreetMap) sélectionnée par le client
  au moment du checkout, remplaçant/complétant l'adresse texte.
- **Programme de fidélité "Teranga Rewards"** : points, paliers, catalogue de récompenses
  échangeables, application d'un code de réduction au checkout, page dédiée `/fidelite`.
- **Carte de remerciement imprimable** générée depuis le détail d'une commande admin.
- **Suppression du paiement à la livraison** : seuls Wave et Orange Money sont désormais acceptés,
  avec instructions de paiement affichées après validation de la commande.
- **Prix total dynamique** affiché à côté du sélecteur de quantité sur la fiche produit (au lieu du
  seul prix unitaire sous le titre).

### Sécurité
- Ajout de `helmet`, `express-rate-limit`, `compression`.
- Verrouillage de compte après 5 échecs de connexion (admin, client, livreur).
- Journal d'audit des tentatives de connexion (`auth_audit_log`).
- Sanitisation systématique des champs texte libres (protection XSS).
- CORS restreint à l'origine configurée en production.
- Gestion d'erreurs sans fuite de stack trace en production.

### Performance
- Découpage de code (code-splitting) : les espaces admin et livreur sont chargés à la demande,
  réduisant le bundle initial téléchargé par les visiteurs de la boutique (~30% de réduction du
  chunk principal, mesuré lors du build de production).
- Mise en cache HTTP longue durée des images statiques (`Cache-Control`, `ETag`).
- Nouveaux index SQL sur les tables avis, messages, fidélité.

### SEO
- Meta tags dynamiques par page (`react-helmet-async`), Open Graph, Twitter Card.
- Données structurées JSON-LD (`Product`, `Organization`).
- `robots.txt` et `sitemap.xml`.

### Documentation
- `docs/SECURITE.md` — politique de sécurité détaillée.
- `docs/FIDELITE_ET_LIVRAISON.md` — notes de conception et justification des choix techniques.
- `docs/GUIDE_LIVREUR.md` — guide d'utilisation du portail livreur.
- Mise à jour de `README.md`, `docs/ARCHITECTURE.md`, `docs/CAHIER_DES_CHARGES.md` et
  `docs/GUIDE_UTILISATEUR_ADMIN.md`.

---

## v1.0 — Version initiale

Boutique en ligne fonctionnelle : catalogue, panier, checkout (paiement à la livraison / Wave /
Orange Money), compte client, suivi de commande, back-office admin (produits, catégories, commandes,
clients, paramètres, tableau de bord), mode clair/sombre, design responsive.
