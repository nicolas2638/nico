# Nico Circuit 0.3.0

Prototype indépendant de course 3D hors ligne. Les noms identifient les véhicules et les circuits. Le garage regroupe 789 entrées, variantes et concepts compris. La carrosserie est paramétrique. Les 19 profils du garage partagent des éléments et des habitacles 3D stylisés. Ils évoquent des familles de modèles et n’ont pas la fidélité de répliques constructeur. Le niveau de détail est réduit pour les adversaires. Performances de jeu approximatives, sans validation constructeur. Les 40 pistes utilisent des coordonnées géographiques adaptées. Décor, dénivelé, largeur, zones de dégagement et position des stands sont approximatifs. Plusieurs configurations sont historiques.

## Jouer

Choisir une voiture et une teinte dans le garage. Faire glisser le véhicule pour le voir sous plusieurs angles. Choisir le circuit puis l’épreuve, le nombre de tours, le niveau d’assistance et la lumière. La caméra habitacle est sélectionnée par défaut.

- Sur écran tactile, maintenir GAZ pour accélérer. Les flèches servent à tourner ou à dépasser en mode guidé. À l’arrêt, choisir Commandes puis R et accélérer pour reculer. D permet de repartir en avant.
- Sur clavier, utiliser les flèches, ZQSD ou WASD, Espace pour freiner, C pour changer la caméra, V pour regarder en arrière, R pour se remettre sur la piste, Échap pour la pause.
- Sur manette à disposition standard, utiliser le stick gauche et les gâchettes. Les volants sans correspondance standard peuvent nécessiter une configuration sous Windows.
- Faire glisser la route pour regarder autour de soi. Toucher un affichage du tableau de bord pour basculer entre le chrono et les instruments. L’icône caméra fait alterner habitacle, poursuite et capot.
- En mode guidé, la voiture freine en courbe et recentre la trajectoire. En sport, gérer le freinage et les écarts. En manuel, gérer la direction et le freinage. Une remise en piste ou une sortie prolongée invalide le tour pour le record.
- En course, cinq adversaires ajustent leur rythme à la classe du joueur. Chrono en solo ou essais libres sans limite de tours. Les réglages et records sont enregistrés localement quand le moteur web autorise le stockage.
- Si l’appareil chauffe, choisir Éco et désactiver le rétroviseur dans Réglages.

## Les deux habitacles spécifiques 0.3

Chercher « Tesla Model Y 2023 » ou « BYD Dolphin 2023 » et choisir Habitacle. Les deux versions sont représentées avec le volant à gauche. Les autres entrées conservent les intérieurs partagés de la 0.2.

- Appuyer sur Zoom + pour examiner le volant, l’écran, la console, la porte, le plafond ou le côté passager. La touche E parcourt les vues. Route ou Échap rétablit la vue de conduite. Repères affiche les zones interactives.
- Sur la Tesla, toucher le levier de droite à l’arrêt pour afficher les rapports. Glisser vers le haut ou vers le bas pour R ou D. Sur la BYD, essayer le sélecteur de la console, les boutons du volant et la rotation de l’écran.
- Choisir R pour afficher la caméra de recul. Explorer les pages de climatisation, d’énergie, de réglage des rétroviseurs et des caméras. Dans Commandes, utiliser Détails 2023 pour retrouver les petits contrôles. Refermer la porte avant de repartir.
- Les commandes de téléphone, de radio et de micro donnent des informations de piste dans le jeu. Aucun appel, accès au micro ou pilotage de véhicule réel. Les aides, les menus et les calculs énergétiques sont des simulations simplifiées. Les finitions et les options peuvent différer du véhicule réel. Tous les boutons des voitures réelles ne sont pas reproduits.
- Références de conception consultées pour les implantations et les fonctions, sans incorporation des images constructeur. [Manuel Tesla](https://www.tesla.com/ownersmanual/2020_2024_modely/fr_fr/), [manuel Dolphin conduite à gauche](https://www.byd.com/material/byd-dolphin/BYD%20DOLPHIN%EF%BC%882023%2625%EF%BC%89Owner%27s%20Manual-Left-hand%20Drive-20260112-EN.pdf) et [présentation BYD Belgique](https://press.bydauto.be/byd-dolphin).

## Habitacle interactif

Dans le garage, Habitacle lance une visite en essais libres. Faire glisser la vue à l’arrêt pour regarder les commandes. Accélérer pour partir. Le bouton Commandes ouvre un panneau de raccourcis et met temporairement la simulation en pause. L’onglet Visibilité permet d’afficher les repères tactiles sur les voitures de route. Certaines touches des petits écrans sont plus faciles à atteindre avec le panneau.

- En vue intérieure, toucher le centre du volant pour klaxonner. Toucher la carte pour passer au chrono puis à la température. Sur les BYD à écran rotatif, toucher le bouton de rotation ou choisir Confort puis Pivoter.
- Au clavier, O ouvre les commandes. Les touches 1, 2, 3 et 4 sélectionnent P, R, N et D. I coupe ou remet le contact à l’arrêt. G change le mode de conduite. K mémorise la vitesse dès 20 km/h. Un appui sur le frein désactive le régulateur.
- Essayer H pour le klaxon, B pour les feux de détresse, L pour les phares et N pour la pluie. X règle les essuie-glaces, F le désembuage, T l’affichage et U l’orientation sur BYD. Les réglages de confort et de visibilité sont simulés localement.
- Les commandes disponibles, leur position, l’éclairage, les écrans, la météo et la dynamique de conduite sont simplifiés pour le jeu. Certains contrôles génériques peuvent ne pas exister sur le modèle d’origine. Des éléments décoratifs restent inactifs. Aucun service constructeur ni véhicule réel n’est connecté.

Les proportions et commandes de référence ont été étudiées en priorité sur la Tesla Model Y 2023, la BYD Dolphin européenne et la MINI Cooper à écran circulaire. Les autres variantes et millésimes reprennent des éléments communs. Les tableaux de bord et interfaces ont été dessinés pour le jeu.

## Plateformes

Windows x64 utilise Microsoft Edge WebView2 Runtime. Si le moteur ne se lance pas, le jeu tente de s’ouvrir dans le navigateur par défaut. Le jeu est extrait dans le dossier utilisateur LocalAppData/NicoCircuit. L’exécutable de test ne possède pas de signature d’éditeur. L’IPA arm64 cible iOS 16 ou supérieur en paysage et doit être signée avant installation sur appareil.

## Construction

Dans NicoCircuit, lancer `python3 tools/pack.py`. Le résultat dans `build/index.html` se joue hors ligne dans un navigateur moderne avec WebGL. Sous macOS avec Xcode, lancer `bash ios/build.sh`. Sous Windows avec Visual Studio C++ x64, Windows SDK et NuGet, exécuter `./windows/build.ps1` dans PowerShell. Le fichier de workflow est limité à la branche de test. Aucune clé requise.

Tracés et Three.js sous licence MIT, références dans LICENCES.txt. Le jeu n’est affilié à aucun constructeur, écurie ou championnat.
