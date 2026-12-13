#!/usr/bin/env bash
# Publica la app en GitHub Pages: sube a la rama gh-pages SOLO los archivos de la app
# (nunca pruebas, documentos ni texto bíblico), sin tocar la rama de trabajo.
# Uso: herramientas/publicar.sh   (desde cualquier carpeta del repo)
set -euo pipefail
cd "$(dirname "$0")/.."

echo "1/4 Pruebas…"
npm test >/dev/null
npm run test:navegador >/dev/null
echo "    todas pasan."

echo "2/4 Armando el paquete…"
paquete=$(mktemp -d)
indice=$(mktemp -u)
trap 'rm -rf "$paquete" "$indice"' EXIT
cp -R index.html pantalla.html sw.js manifest.webmanifest js css fonts icons "$paquete/"
touch "$paquete/.nojekyll"   # que GitHub sirva los archivos tal cual

# Todo lo que sw.js guarda para usar sin internet tiene que estar en el paquete.
for archivo in $(sed -n '/^const ARCHIVOS = \[/,/^\];/p' sw.js | grep -o "'\./[^']*'" | tr -d "'" | sed 's#^\./##'); do
  [ -z "$archivo" ] || [ -f "$paquete/$archivo" ] || { echo "ERROR: falta $archivo (está en la lista de sw.js)"; exit 1; }
done

# Nombre de caché nuevo en cada publicación con cambios: así los PC bajan la versión nueva.
huella=$(cd "$paquete" && find . -type f ! -name sw.js -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-12)
sed -i "s/^const VERSION = 'textos-v1';/const VERSION = 'textos-$huella';/" "$paquete/sw.js"
grep -q "^const VERSION = 'textos-$huella';" "$paquete/sw.js" || { echo "ERROR: no se pudo poner la versión en sw.js"; exit 1; }
echo "    $(find "$paquete" -type f | wc -l) archivos, versión textos-$huella."

echo "3/4 Creando el commit de gh-pages…"
padre=$(git ls-remote origin refs/heads/gh-pages | cut -f1)   # vacío la primera vez
[ -z "$padre" ] || git fetch -q origin gh-pages
export GIT_INDEX_FILE="$indice"   # índice aparte: la rama de trabajo no se toca
git --work-tree="$paquete" add -A .
arbol=$(git write-tree)
if [ -n "$padre" ] && [ "$(git rev-parse "$padre^{tree}")" = "$arbol" ]; then
  echo "    no hay cambios desde la última publicación."
  exit 0
fi
commit=$(git commit-tree "$arbol" ${padre:+-p "$padre"} -m "Publicar $(git rev-parse --short HEAD)")

echo "4/4 Subiendo…"
for intento in 1 2 3 4; do
  git push -q origin "$commit:refs/heads/gh-pages" && break
  [ "$intento" = 4 ] && { echo "ERROR: no se pudo subir a gh-pages"; exit 1; }
  sleep $((intento * 2))
done
echo "Listo: https://axg25.github.io/textos-biblicos/ (GitHub tarda un minuto en actualizarla)."
