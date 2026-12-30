# Cahier des charges --- Boutique chic de produits AliExpress

## 1. Objectif

Créer une page web de présentation de produits AliExpress, moderne,
élégante et très attractive. La page doit permettre au propriétaire du
site d'ajouter lui-même ses produits et ses liens AliExpress, sans
devoir modifier le code HTML à chaque ajout.

Le résultat doit ressembler à une vraie boutique en ligne premium, et
non à une simple liste de liens affiliés.

## 2. Direction artistique

### Style général

-   Design premium, minimaliste, moderne et élégant.
-   Interface propre, aérée et facile à parcourir.
-   Priorité à la qualité des photos et à la présentation des produits.
-   Animations discrètes et fluides au survol et lors du défilement.
-   Éviter les couleurs trop vives, les effets excessifs et l'apparence
    d'un site générique.

### Palette proposée

-   Fond principal : `#F7F7F5`
-   Cartes : `#FFFFFF`
-   Texte principal : `#171717`
-   Texte secondaire : `#777777`
-   Couleur d'accent : `#B58A55` (or doux)
-   Bordures : `#EAE8E3`

### Typographie

Utiliser une combinaison élégante, par exemple : - Titres : Playfair
Display ou une police serif élégante. - Textes et boutons : Inter ou
Manrope.

## 3. Structure de la page d'accueil

### A. En-tête

-   Logo ou nom de la boutique, facilement modifiable.
-   Navigation : Accueil, Tous les produits, Catégories, À propos.
-   Icône de recherche.
-   Bouton ou lien vers les réseaux sociaux.
-   Menu mobile compact et fonctionnel.

### B. Section principale (Hero)

Créer une grande section d'accueil avec : - Un titre accrocheur, par
exemple : « Des trouvailles qui font la différence. » - Un court
sous-titre présentant la sélection de produits. - Un bouton « Découvrir
les produits » qui fait défiler vers le catalogue. - Une image
d'ambiance élégante, sans masquer le contenu.

Le texte, l'image et le bouton doivent être faciles à personnaliser.

### C. Catégories

Afficher les catégories sous forme de boutons ou de petites cartes : -
Tech & Gadgets - Maison & Décoration - Accessoires - Lifestyle - Outdoor
& Camping - Autres

Les catégories doivent être modifiables et les filtres doivent
fonctionner.

### D. Catalogue des produits

Afficher les produits dans une grille responsive : - 4 colonnes sur
grand écran si l'espace le permet. - 2 colonnes sur tablette. - 1 ou 2
colonnes sur mobile selon la largeur disponible.

Chaque carte produit doit contenir : - Une photo nette du produit. - Un
badge facultatif : « Tendance », « Nouveau » ou « Coup de cœur ». - Le
nom du produit. - Une courte description. - Le prix facultatif, avec
devise configurable. - Un bouton clair : « Voir le produit ». - Un lien
vers la page AliExpress du produit.

Au clic sur « Voir le produit », ouvrir le lien AliExpress dans un
nouvel onglet (`target="_blank"`) avec les attributs de sécurité
appropriés (`rel="noopener noreferrer"`).

Ne jamais inventer de prix, de réduction, d'avis ou de disponibilité. Si
une information n'est pas renseignée, ne pas l'afficher.

### E. Recherche et filtres

-   Barre de recherche par nom de produit.
-   Filtrage par catégorie.
-   Option de tri : nouveautés, nom A--Z et prix croissant/décroissant
    lorsque les prix sont renseignés.
-   Message élégant lorsqu'aucun produit ne correspond à la recherche.

### F. Pied de page

-   Nom ou logo de la boutique.
-   Courte phrase de présentation.
-   Liens vers Instagram, TikTok, Pinterest et X, configurables.
-   Liens « Contact », « À propos » et « Confidentialité » si ces pages
    sont créées.
-   Mention de transparence : certains liens peuvent être des liens
    affiliés. Si un achat est effectué via ces liens, le propriétaire du
    site peut recevoir une commission, sans coût supplémentaire pour
    l'acheteur.

## 4. Gestion personnelle des produits --- fonctionnalité essentielle

Le propriétaire doit pouvoir gérer le catalogue depuis une interface
d'administration simple, sans toucher au code.

### Accès à l'administration

-   Ajouter un bouton discret « Administration » dans le pied de page ou
    dans l'en-tête.
-   Prévoir une page ou un panneau d'administration séparé.
-   Prévoir une authentification avant toute mise en production. Ne pas
    considérer un simple mot de passe écrit dans le JavaScript comme une
    vraie protection.

### Ajouter un produit

Formulaire avec les champs suivants : 1. Nom du produit --- obligatoire.
2. URL de la photo --- obligatoire. 3. Lien AliExpress ou lien affilié
--- obligatoire. 4. Catégorie --- obligatoire. 5. Description courte ---
facultative. 6. Prix --- facultatif. 7. Devise --- facultative, TND par
défaut si un prix est saisi. 8. Badge --- facultatif. 9. Statut ---
publié ou brouillon.

Après validation, le produit doit apparaître automatiquement dans le
catalogue s'il est publié.

### Modifier et supprimer

-   Bouton « Modifier » sur chaque produit dans l'administration.
-   Bouton « Supprimer » avec demande de confirmation.
-   Possibilité de masquer un produit sans le supprimer.
-   Possibilité de modifier le lien AliExpress à tout moment.

### Stockage des produits

Pour une première version sans serveur : - Utiliser `localStorage` pour
conserver les produits dans le navigateur. - Les produits restent
disponibles sur le même navigateur et le même appareil. - Ajouter des
boutons « Exporter les produits » et « Importer les produits » au format
JSON pour faire une sauvegarde et restaurer le catalogue.

**Limite importante :** `localStorage` ne synchronise pas les produits
entre plusieurs appareils et ne publie pas les modifications pour tous
les visiteurs. Pour une vraie boutique publique avec une administration
utilisable depuis n'importe quel appareil, prévoir une version connectée
à une base de données et à un backend, avec authentification sécurisée.

## 5. Expérience utilisateur et responsive design

-   Le site doit être parfaitement utilisable sur ordinateur, tablette
    et téléphone.
-   Aucun défilement horizontal.
-   Boutons suffisamment grands sur mobile.
-   Photos avec proportions cohérentes et recadrage propre, sans
    déformer les produits.
-   Navigation mobile simple.
-   Chargement optimisé des images (`loading="lazy"` lorsque pertinent).
-   États visuels clairs pour les boutons, les filtres et les
    formulaires.
-   Contrastes lisibles et navigation clavier correcte.

## 6. Technologies souhaitées

Pour une première version facile à héberger : - HTML5 - CSS3 -
JavaScript vanilla - `localStorage` pour la gestion locale - Aucun
framework obligatoire.

Organiser le projet proprement : - `index.html` : page publique. -
`style.css` : styles et responsive design. - `app.js` : catalogue,
recherche, filtres et affichage. - `admin.html` : interface de
gestion. - `admin.js` : ajout, modification, suppression, import et
export. - `products.json` : données d'exemple facultatives pour le
premier chargement.

Si le projet doit être livré dans un seul fichier HTML, regrouper le CSS
et le JavaScript dans ce fichier, mais garder le code lisible et
commenté.

## 7. Contenu de démonstration

Créer quelques produits fictifs uniquement pour montrer le rendu. Les
identifier clairement comme exemples et ne pas inventer de vrais liens
AliExpress.

Le catalogue doit être vide ou afficher ces exemples tant que le
propriétaire n'a pas ajouté ses propres produits.

## 8. Qualité et vérifications avant livraison

Vérifier que : - L'ajout d'un produit fonctionne. - Le produit ajouté
apparaît dans la boutique. - La modification et la suppression
fonctionnent. - Les liens AliExpress ouvrent la bonne URL. - La
recherche et les filtres fonctionnent. - L'import et l'export JSON
fonctionnent. - Les champs obligatoires sont validés. - Le site est
responsive sur mobile et ordinateur. - Les liens externes sont
sécurisés. - Aucun prix, avis ou avantage commercial n'est inventé.

## 9. Résultat attendu

Livrer une boutique vitrine premium, moderne et professionnelle, avec
une administration simple permettant au propriétaire d'ajouter, modifier
et supprimer ses produits AliExpress et de coller lui-même ses liens
affiliés.

La priorité est une expérience visuelle chic, des photos mises en
valeur, une navigation très simple et une gestion des produits
accessible à une personne qui ne sait pas programmer.
