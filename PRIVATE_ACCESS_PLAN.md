# Accès privé — préparation (non activé)

La redirection du bouton web vers ChatGPT a été neutralisée. Les clients natifs Android, Apple et Windows conservent encore leur comportement antérieur : ils doivent être adaptés avant distribution.

## Prérequis serveur
- Serveur HTTPS indépendant, dont le propriétaire contrôle le stockage et les sauvegardes.
- Configuration initiale du code uniquement dans une page d'administration sécurisée, jamais dans GitHub, le catalogue public ou une conversation.
- Stockage d'un dérivé de code par Argon2id avec sel aléatoire; limiter les essais et journaliser les échecs sans conserver le code.
- Après validation, émettre un jeton aléatoire opaque distinct par appareil, révocable, avec rotation et expiration. Stocker dans Keychain iOS/macOS, Android Keystore (via stockage chiffré) et Windows DPAPI/Credential Manager.
- API /v1/auth/enroll, /v1/auth/refresh, /v1/devices, /v1/files, /v1/files/{id}/download, /v1/sync. Toutes les routes privées nécessitent une autorisation côté serveur.
- Les fichiers et métadonnées privés ne doivent jamais être dans catalogue.json, les artefacts Actions, le dépôt public, ni accessibles via une URL statique sans contrôle d'accès.
- Sync par version/ETag, reprise réseau, vérification d'intégrité et gestion des conflits. La synchronisation en arrière-plan dépend des restrictions OS.
- Aucun mot de passe ChatGPT ou Apple nécessaire.

## Blocage
Le README actuel indique que le Hub privé est hébergé séparément et requiert le compte ChatGPT propriétaire. Aucune API indépendante ni accès à l'administration de cet hébergement n'est disponible dans ce dépôt. Ne pas simuler une authentification côté navigateur ou mettre un code dans le JavaScript.

## Validation avant diffusion
1. Provisionner le serveur et son domaine HTTPS.
2. Implémenter les clients natifs et les tests de sécurité.
3. Vérifier qu'un visiteur anonyme ne peut ni lister ni télécharger les fichiers privés.
4. Tester inscription, reconnexion, révocation, synchronisation et perte réseau sur iOS, Android/TV, Windows, macOS.
5. Compiler les quatre variantes et vérifier leurs empreintes; ne pas publier avant réussite.
