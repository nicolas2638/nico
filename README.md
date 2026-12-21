# Nicolas Hub 1.0.0

Nicolas Hub rassemble les applications de Nicolas. Le [Hub web privé](https://nicolas-hub-mobile.espace-de-tr-0924.chatgpt.site/) fonctionne indépendamment du dépôt public prévu pour les versions natives. Il faut ouvrir la page avec le compte ChatGPT propriétaire. L’accès aux fichiers est en lecture seule.

Cette archive contient les sources des applications natives. Les installateurs se construisent séparément. Elle ne contient ni clé de signature, ni fichiers d’utilisateur, ni identifiants de bibliothèque. Le serveur privé a son propre dépôt géré par l’hébergeur.

## Utilisation

Le Hub natif charge le catalogue public au démarrage puis à la reprise, au maximum une fois par minute en automatique. Une actualisation manuelle est disponible. La dernière version valide reste en cache. Les favoris et les demandes de téléchargement restent sur l’appareil.

Le bouton **Mes fichiers privés** ouvre le Hub web dans le navigateur. Les installateurs générés avec ChatGPT sont filtrés selon leur extension et leur nom. Vérifier la plateforme avant toute installation. Le site affiche d’abord les versions récentes, puis permet de charger les fichiers plus anciens. Les demandes de téléchargement ne prouvent pas la réussite de l’installation.

### iPhone

Dans Safari, ouvrir le Hub privé, utiliser Partager puis Sur l’écran d’accueil. Cette version ne nécessite aucun emplacement SideStore. Auralis 5.2.0 dispose déjà d’un lien GitHub public lié à une révision précise. Les IPA publics peuvent être transmis directement à SideStore FR. SideStore gère leur téléchargement et leur signature. L’empreinte affichée sert de référence.

Pour un fichier privé, le télécharger avec son compte ChatGPT, puis choisir Signer › Choisir un IPA dans SideStore FR. Les liens privés ne sont pas transmis à une autre app. Connecter le Wi-Fi et LocalDevVPN. L’amorçage de SideStore nécessite un ordinateur. En cas d’expiration ou de perte du jumelage, un nouvel accès au PC peut être nécessaire. Avec un compte Apple gratuit, renouveler avant sept jours. La limite de trois apps actives inclut SideStore et une éventuelle version native du Hub.

### Android et Android TV

Un APK commun cible Android 8 ou plus récent avec une WebView à jour. Il déclare les lanceurs tactile et TV. Les flèches et les touches OK et Retour contrôlent la navigation. L’APK du catalogue est téléchargé dans le cache privé et vérifié avant de proposer l’installation du système. Android peut demander une autorisation pour cette source. La même clé de publication doit être conservée pour les mises à jour.

### Windows et macOS

Les versions natives vérifient la taille et l’empreinte SHA-256 du téléchargement de leur plateforme. L’utilisateur choisit ensuite d’ouvrir le fichier. Le client Windows x64 inclut .NET et utilise Microsoft Edge WebView2. L’application Mac universelle vise macOS 13 minimum sur Intel et Apple Silicon. Le DMG contient un raccourci vers Applications. La signature locale du Mac ne vaut pas notarisation Apple. Le système peut bloquer l’ouverture des éditions personnelles. Ne désactiver aucune protection globale.

## Vérification et construction

Depuis la racine du dossier, avec Python 3.11 ou plus récent et Node 20 ou plus récent, lancer les vérifications locales.

    python3 tools/pack.py
    node tools/check.mjs

Le fichier build/Hub.html est l’interface autonome réservée aux téléchargements publics. Le lien vers le catalogue privé permet de revenir au site. Le catalogue initial intègre Auralis 5.2.0. Les autres versions publiques apparaîtront lorsque le flux de nicolas2638/nico sera publié.

Le fichier .github/workflows/build.yml prépare quatre artefacts sur les machines standard de GitHub Actions. Il ne distribue rien publiquement dans Releases. Les builds prévus sont un IPA arm64 sans signature de compte pour iOS 16 minimum, un DMG universel, un EXE Windows x64 et un APK non signé. Les deux versions Apple sont compilées avec les SDK Xcode installés sur le Mac de compilation.

Le flux Android joint apksigner.jar à l’APK préparé. Vérifier la somme des fichiers reçus avant d’utiliser cet outil. Pour signer localement avec un trousseau contenant une clé dédiée, utiliser Bash avec Java installé et conserver le trousseau hors du projet.

    bash tools/sign-android.sh chemin-vers-artefact chemin-vers-cle.jks

La clé et son mot de passe restent privés. Conserver une sauvegarde personnelle des deux. Ne jamais déposer d’identifiants Apple, de profil personnel ou de fichier de jumelage dans le dépôt.

## Ajouter une version publique

Le dépôt de distribution prévu est nicolas2638/nico. Le fichier public catalogue.json contient uniquement des installateurs validés. Les liens sont limités aux ressources des publications de ce dépôt et à la version existante d’Auralis sur sa révision fixe. L’installation automatique silencieuse est exclue.

Après approbation du propriétaire, publier uniquement les installateurs prévus dans une version GitHub stable. Dans un dossier vide, réunir les fichiers de cette même application destinés au catalogue. Le script ci-dessous compare les tailles et les empreintes des fichiers locaux aux métadonnées de GitHub. Il produit le catalogue local et ne modifie pas GitHub.

    python3 tools/catalogue.py hub-1.0.0 dossier-installateurs hub "Nicolas Hub" 1.0.0 "Catalogue et téléchargements" --apk both
    python3 tools/pack.py
    node tools/check.mjs

Contrôler la modification avant d’enregistrer le catalogue dans la branche main. Les nouvelles applications dans les fichiers privés et les publications GitHub restent deux opérations distinctes.

## Documentation

- [Installation de SideStore](https://docs.sidestore.io/docs/installation/install)
- [Prérequis de SideStore](https://docs.sidestore.io/docs/installation/prerequisites)
- [Liens SideStore](https://docs.sidestore.io/docs/advanced/url-schema)
- [Compte Apple gratuit](https://docs.sidestore.io/docs/faq)
- [Publications GitHub](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
