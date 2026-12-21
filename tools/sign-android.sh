#!/bin/bash
# Signature sur la machine du propriétaire. Ne pas transférer la clé dans le dépôt.
set -euo pipefail
if [ "$#" != 2 ]; then echo "Utilisation : bash tools/sign-android.sh dossier-artefact chemin-vers-cle.jks" >&2; exit 2; fi
dir="$1"
key="$2"
test -f "$key"
test -f "$dir/apksigner.jar"
test -f "$dir/NicolasHub-1.0.0-unsigned.apk"
if [ -e "$dir/NicolasHub-1.0.0-Android-TV.apk" ]; then echo "Le fichier de destination existe déjà."; exit 1; fi
java -jar "$dir/apksigner.jar" sign --ks "$key" --out "$dir/NicolasHub-1.0.0-Android-TV.apk" "$dir/NicolasHub-1.0.0-unsigned.apk"
java -jar "$dir/apksigner.jar" verify --verbose --print-certs "$dir/NicolasHub-1.0.0-Android-TV.apk"
