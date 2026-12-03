# Fiche du store — français

Chrome Web Store et Edge Add-ons. Le nom et le résumé viennent de `extension/public/_locales/fr/messages.json`.

## Nom (≤ 75)

Perigee.info – suivi de l’espace en direct

## Résumé (≤ 132)

Suivez l'ISS, Voyager 1, un orbiteur martien ou 16 000 autres objets en direct et en 3D, dans le panneau latéral du navigateur.

## Catégorie

Éducation

## Description

Cette extension de Perigee.info place les objets de l’espace dans le panneau latéral de votre navigateur : choisissez-en jusqu’à trois et regardez-les se déplacer, en direct et en 3D, à côté de la page que vous lisez.

SUIVEZ N’IMPORTE QUEL OBJET
• Plus de 16 000 objets : tous les satellites actifs autour de la Terre (l’ISS, Tiangong, Hubble, Starlink…), les engins en orbite autour de la Lune et de Mars, les sondes qui traversent le système solaire (Voyager 1 et 2, New Horizons, Parker Solar Probe, JWST…), les planètes et leurs lunes, des comètes, des astéroïdes remarquables, des sites d’atterrissage.
• Recherche dès la première lettre, par nom, numéro de catalogue NORAD, identifiant COSPAR ou identifiant JPL Horizons.

DES VALEURS EN DIRECT
• Satellites terrestres : altitude, vitesse, pays ou mer survolé, au soleil ou dans l’ombre de la Terre.
• Orbiteurs de la Lune et de Mars : altitude et vitesse autour d’elles.
• Sondes, planètes et petits corps : distance à la Terre et au Soleil (km et ua), temps de trajet de la lumière, vitesse.
• Robots d’exploration et sites d’atterrissage : leur position sur Mars, la Lune ou un autre corps, et la distance parcourue par chaque robot.
• Les valeurs changent chaque seconde, et le panneau indique quand une position est extrapolée ou qu’une trajectoire publique a pris fin.

UNE VUE 3D QUI S’ADAPTE
• Par défaut, le Soleil, les planètes et les planètes naines ; chaque objet suivi a sa couleur et son étiquette.
• Recentrer : la vue la plus rapprochée qui contient vos trois objets.
• Suivre : passer à un objet dans sa propre vue, la Terre, la Lune, Mars ou le système solaire, avec son modèle 3D quand la NASA en publie un.
• Voir dans Périgée : ouvrir l’application complète sur cet objet dans un nouvel onglet.

TRANSPARENT ET OUVERT
• Les positions sont calculées dans votre navigateur à partir de données publiques : éléments orbitaux de CelesTrak, éphémérides NASA/JPL Horizons, astronomy-engine. Chaque valeur indique l’âge et l’état de ses données.
• Pour l’éducation et la curiosité, pas pour la navigation ni l’évaluation des risques de collision.
• Français et anglais, selon la langue de votre navigateur.
• Gratuit et libre (MIT) : https://github.com/dlamarre-dev/Perigee

CONFIDENTIALITÉ
L’extension ne demande que le panneau latéral et son propre stockage (vos trois objets et la langue). Elle ne voit pas les pages que vous visitez, ne recueille rien et n’envoie rien à votre sujet. Détails : https://perigee.info/confidentialite.html#extension

## Objectif unique

Afficher la vue 3D en direct des objets dans l’espace de Périgée et suivre jusqu’à trois d’entre eux dans le panneau latéral du navigateur.

## Justification des autorisations

- sidePanel : toute l’interface de l’extension est un panneau latéral, ouvert par son bouton dans la barre d’outils.
- storage : retient les trois objets choisis et la langue de l’interface d’une session à l’autre.

## Code distant

Non. Tout le code de l’extension est dans le paquet. Le panneau latéral intègre le site public perigee.info (le site du projet) dans une iframe : une page web, pas du code exécuté par l’extension.

## Utilisation des données

Ne recueille aucune donnée d’utilisateur.

## Liens

- Site : https://perigee.info/
- Assistance : https://github.com/dlamarre-dev/Perigee/issues
- Politique de confidentialité : https://perigee.info/confidentialite.html#extension

## Images

`images/fr/` : `screenshot-1-iss` … `screenshot-5-mars` (1280 × 800), `promo-440x280`, `marquee-1400x560`, en `.png` et en `.jpg` ; icône `../public/icons/icon-128.png`.
