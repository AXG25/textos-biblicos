# Textos bíblicos

Una aplicación para el PC del Salón del Reino. El hermano de audio y video prepara
una **lista de textos bíblicos** (por ejemplo, los del discurso público) y, durante la
reunión, los va pasando a la **pantalla del salón** en letra grande, blanco sobre negro.
También los ven los conectados por Zoom.

**Abrir la app:** https://axg25.github.io/textos-biblicos/

Funciona en **Chrome** o **Edge** en Windows. Se instala como un programa y, después
de abrirla una vez con internet, funciona **sin internet**.

---

## La app no trae la Biblia (y por qué)

Las condiciones de uso de jw.org no permiten copiar ni repartir el texto de la Biblia
en otras aplicaciones o sitios. Por eso esta app **no contiene ningún texto bíblico**:
cada PC descarga su propia Biblia de jw.org y la app solo la lee **en ese PC**.
Nada se envía a ningún sitio; la Biblia y las listas se quedan guardadas en el
navegador de ese PC.

---

## 1. Instalarla en el PC del salón (una sola vez)

1. Abre https://axg25.github.io/textos-biblicos/ en Chrome o Edge.
2. En la barra de direcciones, a la derecha, pulsa el ícono **Instalar**
   (un monitor con una flecha). Si no lo ves: menú **⋮** → **Instalar Textos bíblicos**
   (en Edge: menú **…** → **Aplicaciones** → **Instalar este sitio como aplicación**).
3. Queda un ícono negro con una **T** en el escritorio y en el menú Inicio.

## 2. Cargar la Biblia (una sola vez por PC)

1. Descarga la Biblia en formato **EPUB** desde jw.org:
   https://www.jw.org/es/biblioteca/biblia/nwt/ → botón de descarga → **EPUB**.
   El archivo se llama `nwt_S.epub` (Traducción del Nuevo Mundo, revisión del 2019).
2. En la app, pulsa **Abrir el archivo de la Biblia** y elige ese archivo
   (o arrástralo y suéltalo sobre la ventana).
3. Tarda unos segundos. Después ya no hace falta el archivo.

Si eliges un archivo que no es esa Biblia, la app lo dice y no guarda nada.

## 3. Preparar la lista (antes de la reunión)

- **Nueva lista** a la izquierda; escribe arriba su nombre (por ejemplo, "Discurso público").
- Escribe una cita en el campo y pulsa **Enter**: `Jn 3:16`, `Mt 24:3-8`, `Sal 83:18`,
  `1 Co 13:4-7`, `Ap 21:3, 4`. Mientras escribes ves el comienzo del texto para comprobarlo.
- O usa **Elegir libro…** para escoger libro, capítulo y versículos con el ratón
  (Mayús + clic elige un rango).
- Para cambiar el orden: arrastra la fila, o selecciónala y pulsa **Alt + ↑ / ↓**.
- Las listas se guardan solas en el PC.

## 4. En la reunión

1. Pulsa **Abrir pantalla del salón**. Se abre una ventana negra.
   Si el PC tiene dos pantallas, puede que Chrome pregunte si permites que la app
   sepa dónde están: di que sí y la ventana se abrirá en la TV.
   Si no, **arrástrala a la TV** y haz **clic** en ella (o pulsa **F11**): se ve a
   pantalla completa y tapa la barra de tareas. **Esc** sale de pantalla completa.
2. Cuando el orador cite un texto, pulsa **Mostrar siguiente** (o la flecha **→**).
   A la derecha ves una copia exacta de lo que sale en la TV, y en **En espera**
   lo que saldrá a continuación.
3. Un texto largo ocupa varias pantallas (la cita dice, por ejemplo, `· 1/3`):
   **→** pasa a la siguiente parte.
4. Para mostrar un texto que no estaba en la lista: escríbelo y pulsa **Ctrl + Enter**.
   Se agrega con la marca **Nuevo** y sale en la TV al instante.
5. Para cualquier texto de la lista, basta con hacer **clic en su fila**.

**Videos de JW Library:** pulsa **Pantalla en negro** (tecla **B**), pon el video en
JW Library y, cuando acabe, vuelve a pulsar **B** o cualquier texto.

**Zoom:** comparte **la pantalla completa de la TV** (la "Pantalla 2"), no solo una
ventana: así los conectados ven tanto los textos como lo que ponga JW Library.

Si la ventana de la TV se cierra sin querer, la app avisa **"La pantalla del salón no
está abierta"**: pulsa **Abrir pantalla del salón** y vuelve a salir lo mismo.

### Atajos de teclado

| Tecla | Qué hace |
|---|---|
| **→**, **Espacio** o **Av Pág** | Mostrar siguiente (la siguiente parte o el siguiente texto) |
| **←** o **Re Pág** | Volver al anterior |
| **B** o **.** | Pantalla en negro / volver a mostrar |
| **/** | Ir al campo para escribir una cita |
| **Enter** (en el campo) | Agregar la cita a la lista |
| **Ctrl + Enter** (en el campo) | Agregarla y mostrarla ya |
| **Alt + ↑ / ↓** (en una fila) | Mover la fila |
| **Supr** (en una fila) | Quitar la fila |

Las mismas teclas funcionan con la ventana de la TV en primer plano (por ejemplo,
con un presentador inalámbrico). Mientras escribes en un campo, las flechas y la **B**
no pasan textos.

---

## Para quien mantenga la app

- Sin dependencias ni compilación: HTML, CSS y JavaScript en `index.html`,
  `pantalla.html`, `js/`, `css/`, `fonts/`, `icons/`, `sw.js` y `manifest.webmanifest`.
- Pruebas: `npm test` (lógica, Node 22) y `npm run test:navegador` (Chromium con
  Playwright, ya instalado en la máquina). Usan una Biblia **falsa** con texto
  inventado (`tests/ayudas/epub-falso.js`): el repositorio no tiene texto bíblico.
- Publicar: `herramientas/publicar.sh` corre las pruebas y sube a la rama `gh-pages`
  solo los archivos de la app (GitHub Pages la sirve desde ahí).
- Íconos: `node herramientas/hacer-iconos.mjs` los genera desde `herramientas/icono.html`.
- Diseño: estilo "Libreto" (`.impeccable/surfaces/index-html.md`). Fuentes Literata,
  Atkinson Hyperlegible y Courier Prime, con licencia OFL (`fonts/OFL.txt`).

## Historial de cambios

- **2026-12-14** — La pantalla del salón tapa la barra de tareas (un clic) y en negro no muestra ningún texto.
  Revisión final: el mando de presentador (Av Pág / Re Pág, y las flechas con el campo vacío) funciona
  aunque el cursor esté en el campo de cita; con la TV cerrada, → no salta textos; una Biblia de jw.org en
  otro idioma se rechaza; el texto deja margen por si la TV mide distinto; un rango de versículos enorme no
  congela la ventana; abrir la app por segunda vez enfoca la ventana existente en vez de apagar la TV.

- **2026-12-13** — Primera versión: importar la Biblia EPUB de jw.org, listas de textos,
  citas escritas o elegidas con el ratón, pantalla del salón con paginación de textos
  largos, pantalla en negro para JW Library, teclas y presentador, aviso y reconexión
  si se cierra la ventana de la TV, instalable y sin internet, publicada en GitHub Pages.
