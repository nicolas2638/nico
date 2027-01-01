# Nico PDF Studio 0.1.0 TEST pour Windows

Éditeur local, indépendant du compagnon iOS. Ouvre et fusionne des PDF, réorganise et tourne les pages, supprime, extrait ou scinde, ajoute du texte, une couleur, une note et crée une copie image. Aucun compte, serveur, abonnement ou envoi de documents.

Le remplacement visuel conserve potentiellement le texte sous-jacent. Ce n'est pas un caviardage ni une édition arbitraire des caractères du PDF. Les PDF chiffrés sont refusés. Les signatures cryptographiques, liens, signets et formulaires peuvent perdre leur validité ou être altérés après réorganisation. Vérifie la copie. Les originaux et les fichiers existants ne sont jamais écrasés.

Lance l'EXE sur Windows 11 x64. Enregistre une nouvelle copie avant de fermer. Le programme peut être non signé et Windows peut afficher un avertissement. Les tests de moteur inclus dans les sources ne constituent pas une validation physique ou complète de l'interface sur ton PC.

Développement : Python 3.12, `pip install -r requirements.txt`, puis `python self_test.py` et `python app.py`. Distribution avec PyInstaller. Dépendances : pypdf, PDFium/pypdfium2, ReportLab, Pillow, Tcl/Tk et Python, sous leurs licences respectives.
