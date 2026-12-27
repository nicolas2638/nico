# Nico Circuit 0.1.0

Prototype indépendant de course 3D hors ligne. Les noms identifient les véhicules et les circuits. Le garage regroupe 789 entrées, variantes et concepts compris. Neuf familles de silhouettes paramétriques et des habitacles stylisés sont partagés entre les modèles. Performances de jeu approximatives, sans validation constructeur. Les 40 pistes utilisent des coordonnées géographiques adaptées. Décor, dénivelé, largeur, zones de dégagement et position des stands sont approximatifs. Plusieurs configurations sont historiques.

## Jouer

Choisir une voiture et une teinte dans le garage. Faire glisser le véhicule pour le voir sous plusieurs angles. Choisir le circuit puis l’épreuve, le nombre de tours, le niveau d’assistance et la lumière. La caméra habitacle est sélectionnée par défaut.

- Sur écran tactile, maintenir GAZ pour accélérer. Les flèches servent à tourner ou à dépasser en mode guidé. Maintenir FREIN à l’arrêt pour reculer.
- Sur clavier, utiliser les flèches, ZQSD ou WASD, Espace pour freiner, C pour changer la caméra, V pour regarder en arrière, R pour se remettre sur la piste, Échap pour la pause.
- Sur manette à disposition standard, utiliser le stick gauche et les gâchettes. Les volants sans correspondance standard peuvent nécessiter une configuration sous Windows.
- Faire glisser la route pour regarder autour de soi. Toucher un affichage du tableau de bord pour basculer entre le chrono et les instruments. L’icône caméra fait alterner habitacle, poursuite et capot.
- En mode guidé, la voiture freine en courbe et recentre la trajectoire. En sport, gérer le freinage et les écarts. En manuel, gérer la direction et le freinage. Une remise en piste ou une sortie prolongée invalide le tour pour le record.
- En course, cinq adversaires ajustent leur rythme à la classe du joueur. Chrono en solo ou essais libres sans limite de tours. Les réglages et records sont enregistrés localement quand le moteur web autorise le stockage.
- Si l’appareil chauffe, choisir Éco et désactiver le rétroviseur dans Réglages.

## Plateformes

Windows x64 utilise Microsoft Edge WebView2 Runtime. Si le moteur ne se lance pas, le jeu tente de s’ouvrir dans le navigateur par défaut. Le jeu est extrait dans le dossier utilisateur LocalAppData/NicoCircuit. L’exécutable de test ne possède pas de signature d’éditeur. L’IPA arm64 cible iOS 16 ou supérieur en paysage et doit être signée avant installation sur appareil.

## Construction

Dans NicoCircuit, lancer `python3 tools/pack.py`. Le résultat dans `build/index.html` se joue hors ligne dans un navigateur moderne avec WebGL. Sous macOS avec Xcode, lancer `bash ios/build.sh`. Sous Windows avec Visual Studio C++ x64, Windows SDK et NuGet, exécuter `./windows/build.ps1` dans PowerShell. Le fichier de workflow est limité à la branche de test. Aucune clé requise.

Tracés et Three.js sous licence MIT, références dans LICENCES.txt. Le jeu n’est affilié à aucun constructeur, écurie ou championnat.
