# Textos bíblicos en pantalla — plan de construcción

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA instalable en PC con la que el hermano de A/V prepara listas de textos bíblicos y los pasa a la pantalla del salón, en blanco sobre negro, leyendo la Biblia del EPUB que cada PC importa.

**Architecture:** Página estática sin compilación: módulos ES en el navegador. La ventana de control (`index.html`) es el cerebro: importa el EPUB, guarda Biblia y listas en IndexedDB, interpreta citas, pagina el texto con las medidas de la pantalla del salón y envía cada página por `BroadcastChannel` a la ventana del salón (`pantalla.html`), que solo pinta. En producción la publica GitHub Pages (`https://axg25.github.io/textos-biblicos/`, rama `gh-pages` con solo los archivos de la app); en las pruebas la sirve un servidor Node sin dependencias (`tests/ayudas/servidor.mjs`).

**Tech Stack:** HTML, CSS, JavaScript (ES2022, módulos), IndexedDB, BroadcastChannel, Service Worker, `DecompressionStream('deflate-raw')`; Node 22 (`node --test`) para pruebas de lógica; Playwright (ya instalado en la máquina, `require('playwright')`) para pruebas en navegador.

**Spec:** `docs/superpowers/specs/2026-12-13-textos-biblicos-design.md`, más `PRODUCT.md` y el contrato visual en `.impeccable/surfaces/index-html.md` (estilo A "Libreto", elegido por el usuario durante la tarea 6; antes era B "Texto del año").

## Global Constraints

- **Cero texto bíblico** en el repo, el paquete desplegado o el servidor. Las pruebas usan un EPUB falso con texto inventado (`tests/ayudas/epub-falso.js`). El EPUB real solo se usa fuera del repo (`/tmp/claude-0/s/994628708832/scratchpad/epub/nwt_S.epub`).
- Sin dependencias de npm en la app ni en el servidor; sin paso de compilación. `package.json` solo tiene scripts.
- Todo el texto de la interfaz en español sencillo. Comentarios del código en español (estilo de los otros repos del usuario).
- Navegadores objetivo: Chrome y Edge actuales en Windows.
- **Cambio de estilo (decisión del usuario, 2026-12-13, durante la tarea 6):** rige el estilo A "Libreto" de `.impeccable/surfaces/index-html.md`. Colores: papel `#F6F7F4`, tinta `#22262B`, riel `#121314`, columna derecha `#ECEEEA`, rojo "En pantalla" `#D2342C`, amarillo "En espera" `#FFD60A`, error `#B3261E`; TV negra con texto `#F4F4F0` y cita `#BDBDB6`. Fuentes: Literata (TV), Atkinson Hyperlegible (interfaz), Courier Prime (citas). Donde las tareas de abajo dicen Alegreya, oro, tarjetas en cuadrícula o ámbar, léase el equivalente del libreto (filas de tabla, botón tinta, error ladrillo).
- (Estilo B, ya no vigente) Colores del contrato: fondo `#0A0D12`, paneles `#0F141C` / `#121822`, filetes `#1B212B` / `#2A3340`, texto `#E9E5DC`, oro de acción `#D9B25F` (solo "Mostrar siguiente" y estado "Siguiente"), rojo `#E25B4F` **solo** para "En pantalla". Pantalla del salón: fondo `#000`, texto `#F4EFE6`, cita `#BDB5A6`.
- Fuentes autoalojadas en `fonts/` (woff2, licencia OFL incluida): Alegreya 400/500 (citas, títulos, texto proyectado) y Alegreya Sans 400/500/700 (interfaz).
- La Biblia esperada: 66 libros, 1189 capítulos, archivo `nwt_S.epub` de jw.org.
- Mensaje para un archivo que no sirve, literal: `Este archivo no parece ser la Biblia «Traducción del Nuevo Mundo (revisión del 2019)». Descárgala de jw.org en formato EPUB.`

## Review Focus

1. **La ventana del salón está cerrada** (nunca se abrió, se cerró sin querer o se recargó) cuando el hermano pulsa → : la ventana de control debe avisar "La pantalla del salón no está abierta" con el botón para abrirla, y al reabrirla debe mostrar lo que estaba en pantalla. → Prueba en la tarea 7.
2. **Archivo equivocado** al importar (PDF, JWPUB, otro EPUB, otra Biblia): mensaje claro, no se guarda nada y se conserva la Biblia que ya hubiera. → Pruebas en las tareas 2 y 6.
3. **Pasaje larguísimo** ("Sal 119" entero): se parte en páginas sin cortar texto ni salirse de la pantalla, y la lista muestra cuántas pantallas son. → Pruebas en las tareas 4 y 7.
4. **Escribiendo una cita**, las flechas y la B no deben pasar textos ni poner la pantalla en negro; solo Enter / Ctrl+Enter actúan. → Prueba en la tarea 7.
5. **El navegador borra los datos** guardados para liberar espacio: tras importar, la app pide almacenamiento persistente (`navigator.storage.persist()`), y si la Biblia falta al abrir, vuelve a la pantalla de importar sin perder las listas que sí queden. → Prueba en la tarea 6.

---

### Task 1: Lector de ZIP y arnés de pruebas

**Files:**
- Create: `package.json` (`{"name":"textos-biblicos","private":true,"type":"module","scripts":{"test":"node --test tests/"}}`)
- Create: `js/zip.js`
- Create: `tests/ayudas/zip.js`
- Test: `tests/zip.test.js`

**Interfaces:**
- Produces: `abrirZip(bytes: Uint8Array): { nombres: string[], texto(nombre: string): Promise<string> }` — lanza `Error('No es un archivo ZIP.')` si no hay directorio central. Lee el directorio central (EOCD), soporta método 0 (guardado) y 8 (deflate, con `DecompressionStream('deflate-raw')`); `texto()` decodifica UTF-8 y lanza `Error('No existe ' + nombre)` si falta.
- Produces (solo pruebas): `crearZip(archivos: Record<string, string>, { comprimir = true } = {}): Uint8Array` con `zlib.deflateRawSync` y `zlib.crc32`.

- [ ] **Step 1: Write the failing test** `tests/zip.test.js`:
  - `lee archivos comprimidos y guardados con tildes`: `crearZip({'mimetype':'application/epub+zip','OEBPS/a.xhtml':'Génesis “¡Mira!”'})` (con y sin compresión) → `abrirZip` lista ambos nombres y `texto('OEBPS/a.xhtml')` es igual al original.
  - `rechaza bytes que no son zip`: `abrirZip(new TextEncoder().encode('%PDF-1.7 …'))` lanza `'No es un archivo ZIP.'`.
- [ ] **Step 2:** `npm test` → FAIL (módulo inexistente).
- [ ] **Step 3:** Implementar `js/zip.js` y `tests/ayudas/zip.js`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `Lector de ZIP para importar el EPUB`.

### Task 2: Leer la Biblia del EPUB

**Files:**
- Create: `js/epub.js`
- Create: `tests/ayudas/epub-falso.js`
- Test: `tests/epub.test.js`
- Create: `herramientas/revisar-epub.mjs` (solo desarrollo; imprime cifras, nunca texto bíblico)

**Interfaces:**
- Consumes: `abrirZip` (tarea 1).
- Produces: `leerBiblia(bytes: Uint8Array): Promise<Biblia>` donde
  `Biblia = { libros: Libro[], capitulos: Record<string, (string|null)[]> }`,
  `Libro = { n: number /*1..66*/, nombre: string /*"Juan"*/, abrev: string /*"Juan", "1 Cor."*/, capitulos: number }`,
  clave de `capitulos` = `"<libro>.<capítulo>"`, posición `v-1` = texto del versículo `v`, `null` si el versículo no existe o no tiene texto.
  Lanza `Error(<mensaje literal de Global Constraints>)` si no hay `OEBPS/biblebooknav.xhtml`, no son 66 libros o algún libro no tiene capítulos.
- Produces (solo pruebas): `crearEpubFalso({ sinLibro?: number } = {}): Uint8Array` — 66 libros con nombres y abreviaturas reales, texto inventado ("Texto de prueba Gén 1:1."), con estos casos especiales: Salmos 3 con `p.ss` ("LIBRO PRIMERO"), `p.sw` (encabezado) y versos `p.sl`/`p.sz`; Juan 8 que empieza en el versículo 12; Mateo 17:21 vacío con solo nota; notas al pie en `div.groupFootnote`; `&#xa0;` y ` ` en el texto; Salmos 119 con 176 versículos largos.

Reglas de extracción (comprobadas en el EPUB real; ver spec):
- Libros: enlaces de `biblebooknav.xhtml` → `biblechapternav{n}.xhtml` y su texto = `abrev`. `nombre` = `<title>` de `bibleversenav{n}_1.xhtml`. Capítulos = archivos `bibleversenav{n}_{c}.xhtml` presentes.
- Por capítulo: en `bibleversenav{n}_{c}.xhtml` los enlaces `archivo#chapter{c}_verse{v}` dan el archivo (cada capítulo está en un solo archivo) y qué versículos existen.
- En el archivo: cortar antes de `<div class="groupFootnote">`; quitar enteros los `<p>` de clase `ss`, `sw` y `w_navigation`; un versículo va desde `id="chapter{c}_verse{v}"` hasta la marca del siguiente versículo o capítulo o el final. Quitar `span.w_ch`, `strong > sup`, `a[epub:type=noteref]` y las etiquetas. Cada `</p>` que separa versos de poesía (`sl`/`sz`) es un salto de línea `\n`; entre párrafos de prosa (`sb`), un espacio. `&nbsp;`/` ` → espacio salvo entre dígitos. Espacios repetidos a uno y recortar. Texto vacío → `null`.
- Atajo aceptado: procesar el XHTML con expresiones regulares (es un archivo generado y muy regular). Comentario `shortcut: regex sobre XHTML generado; si jw.org cambia el formato, pasar a DOMParser`.

- [ ] **Step 1: Write the failing test** `tests/epub.test.js`:
  - `lee 66 libros con nombre y abreviatura`: `libros.length === 66`; `libros[42]` es `{n:43, nombre:'Juan', abrev:'Juan', capitulos:…}`; `libros[45].abrev === '1 Cor.'`.
  - `extrae el versículo limpio`: sin `*` de notas, sin número de versículo, sin texto de notas al pie.
  - `los Salmos guardan versos y no el encabezado`: `capitulos['19.3'][0]` empieza por el texto del verso 1, contiene `\n`, no contiene "LIBRO PRIMERO" ni el encabezado.
  - `Juan 8 empieza en el 12`: `capitulos['43.8'][0] === null` y `capitulos['43.8'][11]` es texto.
  - `Mateo 17:21 vacío es null`.
  - `espacios duros a espacio normal salvo entre dígitos`.
  - `rechaza un EPUB que no es la Biblia`: `crearEpubFalso({sinLibro: 66})` y un ZIP cualquiera → lanza el mensaje literal.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `leerBiblia` y el EPUB falso.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Escribir `herramientas/revisar-epub.mjs <ruta>`: imprime libros, capítulos, versículos con texto, versículos `null` y el máximo de caracteres de un versículo. Correr con el EPUB real. Esperado: `66 libros · 1189 capítulos`, más de 31 000 versículos con texto, ningún error. No imprimir texto.
- [ ] **Step 6:** Commit `Lectura de la Biblia desde el EPUB de jw.org`.

### Task 3: Entender citas

**Files:**
- Create: `js/citas.js`
- Test: `tests/citas.test.js`

**Interfaces:**
- Consumes: `Biblia`, `Libro` (tarea 2).
- Produces:
  - `Cita = { libro: number, capitulo: number, versiculos: number[] }` (`versiculos` ordenados, sin repetidos; vacío = capítulo entero).
  - `leerCita(texto: string, biblia: Biblia): { ok: true, cita: Cita } | { ok: false, error: string }`
  - `nombreCita(cita: Cita, libros: Libro[]): string` — "Juan 3:16", "Mateo 24:3-8", "1 Corintios 13:4, 7", "Juan 3:16-18, 20", "Salmo 83:18" (libro 19 → "Salmo" en singular), "Salmo 23" (capítulo entero), "Judas 3" (libro de un capítulo).
  - `versiculosDe(cita: Cita, biblia: Biblia): { n: number, texto: string }[]` (salta los `null`).

Reglas:
- Normalizar: minúsculas, sin tildes, sin puntos, espacio opcional tras el número inicial ("1 co" = "1co"), `.` o `:` como separador capítulo:versículo, rangos con `-` o `–`, listas con `,` o `;`.
- Libro: primero coincidencia exacta con nombre, abreviatura del EPUB o alias; luego prefijo único de un nombre. Alias fijos: `gn:1 ex:2 lv:3 nm:4 dt:5 jue:7 rt:8 sl:19 sal:19 pr:20 ec:21 cnt:22 cantares:22 is:23 jer:24 ez:26 dn:27 os:28 mi:33 hab:35 sof:36 zac:38 mal:39 mt:40 mr:41 mc:41 lc:42 lu:42 jn:43 hch:44 ro:45 rm:45 ga:48 ef:49 fil:50 flp:50 col:51 1ts:52 2ts:53 1tm:54 2tm:55 tit:56 flm:57 heb:58 stg:59 snt:59 1p:60 1pe:60 2p:61 2pe:61 1jn:62 2jn:63 3jn:64 jud:65 ap:66 rev:66 revelacion:66`.
- Libro de un capítulo con un solo número ("Jud 3") → versículo.
- Errores literales: `No reconozco el libro «<texto>».`; si el prefijo es ambiguo: `¿Cuál libro? <hasta 4 nombres separados por coma>`; `<Libro> solo tiene <N> capítulos.`; `<Libro> <c> solo tiene <N> versículos.`; `<Libro> <c> empieza en el versículo <N>.`; `<nombreCita> no tiene texto en esta traducción.`; `El rango <a>-<b> está al revés.`; texto vacío o sin capítulo: `Escribe una cita, por ejemplo: Jn 3:16`.

- [ ] **Step 1: Write the failing test** `tests/citas.test.js` (con `crearEpubFalso` + `leerBiblia`):
  - `Jn 3:16`, `juan 3.16`, `JUAN 3:16`, `Jn3:16` → `{libro:43, capitulo:3, versiculos:[16]}`.
  - `1 Co 13:4, 7`, `1co 13:4;7` → libro 46, `[4,7]`; nombre `"1 Corintios 13:4, 7"`.
  - `Mt 24:3-8` → `[3,4,5,6,7,8]`, nombre `"Mateo 24:3-8"`; `Jn 3:16-18, 20` → nombre `"Juan 3:16-18, 20"`.
  - `Sal 83:18` → nombre `"Salmo 83:18"`; `Sal 23` → `versiculos: []`, nombre `"Salmo 23"`.
  - `Jud 3` → libro 65, capítulo 1, `[3]`, nombre `"Judas 3"`.
  - `Ap 21:3, 4` y `Rev 21:3` → libro 66.
  - Errores: `Jn 22:1` → `"Juan solo tiene 21 capítulos."`; `Jn 3:99` → `"Juan 3 solo tiene 36 versículos."`; `Jn 8:5` → `"Juan 8 empieza en el versículo 12."`; `Mt 17:21` → `"Mateo 17:21 no tiene texto en esta traducción."`; `Ju 3:1` → empieza por `"¿Cuál libro?"`; `Xyz 1:1` → `"No reconozco el libro «Xyz»."`; `Mt 24:8-3` → `"El rango 8-3 está al revés."`; `''` → `"Escribe una cita, por ejemplo: Jn 3:16"`.
  - `versiculosDe` de `Mt 17:20-22` devuelve 20 y 22 (salta 21).

  (El EPUB falso debe dar a Juan 21 capítulos y a Juan 3 36 versículos, como el real.)
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `js/citas.js`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `Entender citas bíblicas escritas`.

### Task 4: Paginar el texto para la pantalla

**Files:**
- Create: `js/diapositiva.js`
- Test: `tests/diapositiva.test.js`

**Interfaces:**
- Produces:
  - `paginar(versiculos: {n:number, texto:string}[], cabe: (pagina: {n,texto}[], px: number) => boolean, { maxPx: number, minPx: number }): { px: number, paginas: {n:number, texto:string, sigue?: true}[][] }`.
    Una sola página si todo cabe a `minPx` (entonces `px` = el mayor tamaño entero que cabe, búsqueda binaria entre `minPx` y `maxPx`). Si no cabe: llenar páginas en orden a `minPx` con tantos versículos como quepan; un versículo que solo no cabe se parte por frases (`/(?<=[.;:?!”])\s+/`) y, si aún no cabe, por palabras; los trozos que continúan llevan `sigue: true` (no se repite el número). Con varias páginas, `px` = el mayor tamaño que cabe en **todas**.
  - `tamanos(alto: number): { maxPx: number, minPx: number }` = `{ maxPx: Math.round(alto * 0.085), minPx: Math.round(alto * 0.045) }` (a 1080 px de alto: 92 y 49).
  - `pintar(contenedor: HTMLElement, cita: string, pagina: {n,texto,sigue?}[], px: number, total?: string): void` — marcado de la diapositiva: `<div class="diapo" style="--px:…"><p class="texto"><sup>n</sup>…</p><p class="cita">Juan 3:16 · 1/2</p></div>`. El número de versículo es `<sup>` salvo cuando `sigue`. Los `\n` de poesía se pintan como saltos de línea. La usan la ventana del salón y el espejo de la ventana de control.
  - `crearMedidor(ancho: number, alto: number): (pagina, px) => boolean` — un `div` oculto de `ancho×alto` con la misma hoja `css/pantalla.css`, pinta con `pintar` y compara `scrollHeight <= clientHeight` y `scrollWidth <= clientWidth`.

- [ ] **Step 1: Write the failing test** `tests/diapositiva.test.js` con un `cabe` falso (`caracteres × px ≤ capacidad`):
  - `un texto corto sale en una página al tamaño máximo`.
  - `un texto mediano baja de tamaño pero queda en una página` (px entre min y max).
  - `un pasaje largo se parte en varias páginas al mismo px y no pierde texto`: unir los textos de todas las páginas = unir los originales.
  - `un versículo enorme se parte por frases y los trozos siguientes llevan sigue`.
  - `176 versículos (como Sal 119) dan muchas páginas y ninguna vacía`.
  - `tamanos(1080)` → `{maxPx: 92, minPx: 49}`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `paginar` y `tamanos` (puros) y `pintar` / `crearMedidor` (DOM; se prueban en la tarea 7).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `Paginación del texto para la pantalla del salón`.

### Task 5: Ventana del salón y servidor

**Files:**
- Create: `tests/ayudas/servidor.mjs` — `servir(raiz, puerto = 0): Promise<{ url: string, cerrar(): Promise<void> }>`; sirve la carpeta con tipos MIME correctos (`.html .js .css .woff2 .png .webmanifest .json`), `Cache-Control: no-cache` y `404` fuera de la carpeta (bloquear `..`). Las rutas de la app son relativas (`./js/app.js`), porque en GitHub Pages vive bajo `/textos-biblicos/`.
- Create: `pantalla.html`, `js/pantalla.js`, `css/pantalla.css`, `js/canal.js`
- Create: `fonts/` (Alegreya 400/500, Alegreya Sans 400/500/700, subconjuntos latin y latin-ext, más `fonts/OFL.txt`), `css/fuentes.css`
- Test: `tests/navegador/ayuda.js` (arranca `servir()` en un puerto libre y Chromium de Playwright), `tests/navegador/pantalla.test.js`

**Interfaces:**
- Produces (`js/canal.js`): `const CANAL = 'textos-biblicos'`; mensajes:
  - control → salón: `{ tipo: 'mostrar', cita: string, pagina: {n,texto,sigue?}[], px: number, total: string|null }`, `{ tipo: 'negro' }`, `{ tipo: 'hola?' }`.
  - salón → control: `{ tipo: 'hola', ancho: number, alto: number }` (al cargar, al cambiar de tamaño y como respuesta a `hola?`), `{ tipo: 'tecla', tecla: 'siguiente'|'anterior'|'negro' }`, `{ tipo: 'adios' }` (en `pagehide`).
- Ventana del salón: fondo negro, `cursor: none`, sin selección de texto, sin barras de desplazamiento; texto centrado en Alegreya, `color #F4EFE6`, cita debajo en Alegreya Sans versalitas espaciadas `#BDB5A6`, a `0.4 × px`. Teclas →, Espacio, Av Pág = `siguiente`; ←, Re Pág = `anterior`; B, `.` = `negro`: no actúa por su cuenta, las reenvía al control. Doble clic = pantalla completa.
- Reconexión: si recibe `mostrar` después de recargar, pinta sin transición.

- [ ] **Step 1: Write the failing test** `tests/navegador/pantalla.test.js`:
  - `pinta lo que manda el control`: abrir `/pantalla.html` (1920×1080), publicar `mostrar` desde otra página del mismo origen → `.texto` contiene el texto, `.cita` = `"Salmo 83:18"`, el fondo es negro y nada se desborda (`scrollHeight ≤ innerHeight`).
  - `negro deja la pantalla vacía`.
  - `saluda con su tamaño` (`hola` con `ancho: 1920, alto: 1080`).
  - `reenvía las teclas` (→ produce `{tipo:'tecla', tecla:'siguiente'}`).
- [ ] **Step 2:** `node --test tests/navegador/` → FAIL.
- [ ] **Step 3:** Implementar servidor, canal, ventana del salón y fuentes.
- [ ] **Step 4:** `node --test tests/navegador/` → PASS.
- [ ] **Step 5:** Commit `Ventana del salón`.

### Task 6: Ventana de control — importar la Biblia y armar listas

Antes de escribir CSS: leer `/root/.claude/plugins/cache/impeccable/impeccable/4.13.8/skills/impeccable/reference/craft-floor.md` y el contrato en `.impeccable/surfaces/index-html.md`. La maqueta elegida está en `.impeccable/mocks/decision/texto-del-ano.html` (local, no está en git).

**Files:**
- Create: `index.html`, `css/app.css`, `js/app.js`, `js/almacen.js`, `js/lista.js`
- Test: `tests/navegador/control.test.js`

**Interfaces:**
- Consumes: `leerBiblia` (2), `leerCita`, `nombreCita`, `versiculosDe` (3).
- Produces (`js/almacen.js`, IndexedDB base `textos-biblicos` versión 1, almacenes `biblia` y `listas`):
  `guardarBiblia(b: Biblia): Promise<void>` (reemplaza toda la Biblia en una transacción), `cargarBiblia(): Promise<Biblia|null>`,
  `cargarListas(): Promise<Lista[]>`, `guardarLista(l: Lista): Promise<void>`, `borrarLista(id: string): Promise<void>`.
  `Lista = { id: string, nombre: string, creada: number, textos: Item[] }`, `Item = { id: string, cita: Cita, enVivo?: true, mostrado?: true }`.
- Produces (`js/lista.js`, puro): `agregar(l, cita, {enVivo}) → Lista`, `mover(l, id, delta) → Lista`, `quitar(l, id) → Lista`, `duplicar(l, id) → Lista` (devuelven una lista nueva).

Pantallas y comportamiento:
- **Sin Biblia:** pantalla de bienvenida dentro del mismo diseño: 1) enlace "Descargar la Biblia de jw.org" (`https://www.jw.org/es/biblioteca/biblia/nwt/`) con la indicación "elige el formato EPUB"; 2) botón "Abrir el archivo de la Biblia" (input `accept=".epub"`) y zona para soltar el archivo. Mientras importa: "Leyendo la Biblia…" con barra de progreso. Error: el mensaje literal, sin guardar nada. Al terminar: `navigator.storage.persist()` y pasar a las listas.
- **Riel de listas** (250 px): listas por fecha de creación, la abierta resaltada; "+ Nueva lista" crea "Lista sin nombre" y enfoca su nombre para editarlo; renombrar en el título; borrar con confirmación en línea (no modal). Abajo: "Traducción del Nuevo Mundo (2019) · cargada en este PC" y "Cambiar archivo".
- **Agregar textos:** campo "Escribe una cita… ej. Ro 12:2" sobre la cuadrícula. Mientras se escribe: vista previa (nombre de la cita + inicio del texto) o el error, en ámbar cálido `#E8A27C` con icono (nunca en rojo: el rojo es solo para "En pantalla"). Enter agrega al final; Ctrl+Enter agrega con `enVivo: true` y lo muestra de inmediato (tarea 7). "Elegir libro…" abre un panel en línea: cuadrícula de 66 libros → capítulos → versículos (clic o Mayús+clic para rango) → "Agregar".
- **Cuadrícula de textos:** tarjetas en 3 columnas con nombre de la cita (Alegreya) e inicio del texto; etiqueta de estado arriba a la derecha (Mostrado · En pantalla · Siguiente · En vivo · "2 pantallas"). Reordenar arrastrando y con Alt+↑/↓; quitar con Supr o botón "Quitar"; "Duplicar" copia la tarjeta justo debajo. Los cambios de estado nunca reordenan las tarjetas.
- Si al abrir falta la Biblia pero hay listas, se muestra la bienvenida y las listas siguen guardadas.

- [ ] **Step 1: Write the failing test** `tests/navegador/control.test.js` (EPUB falso escrito a un archivo temporal):
  - `importa la Biblia y la recuerda al recargar`.
  - `un archivo equivocado muestra el mensaje y no borra la Biblia anterior` (importar la buena, luego un ZIP cualquiera → mensaje literal; al recargar sigue cargada).
  - `pide almacenamiento persistente al importar` (sustituir `navigator.storage.persist` con `page.addInitScript` y comprobar la llamada).
  - `crea una lista, agrega Jn 3:16 y Mt 24:3-8, reordena y sobrevive a recargar`.
  - `una cita mala muestra el error y no agrega nada` (`Jn 22:1`).
  - `sin Biblia pero con listas, muestra la bienvenida y conserva las listas` (borrar solo el almacén `biblia`).
- [ ] **Step 2:** `node --test tests/navegador/` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `node --test tests/navegador/` → PASS.
- [ ] **Step 5:** Captura a 1440×900 en `.impeccable/review/control-listas.png`, mirarla contra la maqueta elegida y corregir lo evidente.
- [ ] **Step 6:** Commit `Ventana de control: importar la Biblia y armar listas`.

### Task 7: Ventana de control — en vivo

**Files:**
- Modify: `index.html`, `css/app.css`, `js/app.js`
- Create: `js/envivo.js`
- Test: `tests/navegador/envivo.test.js`

**Interfaces:**
- Consumes: canal (5), `paginar`, `tamanos`, `pintar`, `crearMedidor` (4), almacén y listas (6).
- Produces (`js/envivo.js`): `crearEnVivo({ canal, medir }): { abrirPantalla(): Promise<void>, mostrar(itemId, pagina = 0): void, siguiente(): void, anterior(): void, negro(): void, estado(): { itemId: string|null, pagina: number, total: number, negro: boolean, conectada: boolean } }`. Recuerda qué hay en pantalla; al recibir `hola` vuelve a enviar la página actual (reconexión). Pagina con las medidas que reporta la ventana del salón (1920×1080 por defecto si aún no hay `hola`) y vuelve a paginar si cambian.

Comportamiento:
- **Escenario** (arriba): copia de la pantalla del salón a escala, pintada con `pintar` en una caja del tamaño real reducida con `transform: scale()`, para que sea exactamente lo que se ve. Etiqueta "● En pantalla" en rojo y "Pantalla 2 · 1920×1080". Al lado: tarjeta "Siguiente" (cita + inicio), botón oro "Mostrar siguiente →", "← Anterior" y "Negro (B)".
- **Abrir la pantalla del salón:** botón visible mientras no esté conectada. Si existe `window.getScreenDetails` y hay otra pantalla, pedir permiso y abrir `pantalla.html` como ventana emergente ocupando la otra pantalla; si no, abrir la ventana y mostrar "Arrástrala a la TV y pulsa F11 (o doble clic)". Si no hay `hola` en 2 s → aviso "La pantalla del salón no está abierta" con el botón "Abrir".
- **Pasar textos:** →, Espacio, Av Pág = siguiente (página siguiente del texto actual o primer página del siguiente texto); ←, Re Pág = anterior; B o `.` = negro / volver a mostrar; clic en una tarjeta = mostrarla. Las mismas teclas llegan desde la ventana del salón (`tecla`). Con el foco en un campo de texto, solo actúan Enter y Ctrl+Enter.
- Al mostrar un texto se marca `mostrado`; un texto `enVivo` conserva "En vivo" hasta mostrarse. Antes de pulsar, la siguiente página ya está paginada (el cambio es inmediato). Con varias páginas, la tarjeta muestra "2 pantallas" y la cita "· 1/2".
- "Negro" envía `negro`: la ventana del salón queda negra para que JW Library pueda ponerse encima. Ayuda corta junto al botón: "Para un video de JW Library: pon Negro y reprodúcelo; para volver, pulsa cualquier texto".

- [ ] **Step 1: Write the failing test** `tests/navegador/envivo.test.js` (control y salón en dos páginas del mismo contexto, salón a 1920×1080):
  - `abrir y mostrar el primer texto` → la ventana del salón muestra su cita y el espejo del control tiene el mismo HTML.
  - `→ pasa al siguiente y ← vuelve`; las teclas enviadas desde la ventana del salón hacen lo mismo.
  - `Sal 119 se pagina: muchas pantallas, nada desbordado`: en cada página `scrollHeight ≤ clientHeight` en la ventana del salón y la cita termina en `· 1/N`.
  - `B pone negro y vuelve`.
  - `con el foco en el campo, → no pasa de texto` (escribir "Jn" y pulsar → : sigue el mismo texto en pantalla).
  - `Ctrl+Enter agrega en vivo y lo muestra ya`.
  - `si se cierra la ventana del salón avisa, y al reabrir muestra lo mismo`.
- [ ] **Step 2:** `node --test tests/navegador/` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `node --test tests/navegador/` → PASS.
- [ ] **Step 5:** Capturas `.impeccable/review/desktop.png` (1440×900, con un texto en pantalla) y `.impeccable/review/salon.png` (1920×1080); corregir lo evidente.
- [ ] **Step 6:** Commit `Ventana de control: pasar textos en vivo`.

### Task 8: Instalable y sin internet

**Files:**
- Create: `manifest.webmanifest` (`name: "Textos bíblicos"`, `short_name: "Textos"`, `lang: "es"`, `start_url: "./"`, `display: "standalone"`, `background_color` y `theme_color: "#0A0D12"`, íconos 192/512 y maskable 512)
- Create: `icons/icon-192.png`, `icons/icon-512.png`, `icons/maskable-512.png` (generados con Playwright desde `herramientas/icono.html`: una "T" en Alegreya oro `#D9B25F` sobre `#0A0D12`; sin logotipos de jw.org)
- Create: `sw.js` — precarga la lista fija de archivos de la app con un nombre de caché versionado (`textos-v1`); responde primero desde la caché; al activar borra cachés viejas.
- Modify: `index.html`, `pantalla.html` (enlazar manifest, registrar el service worker)
- Test: `tests/navegador/pwa.test.js`

- [ ] **Step 1: Write the failing test** `tests/navegador/pwa.test.js`:
  - `el manifiesto es válido` (campos de arriba; los íconos responden 200 y miden lo que dicen).
  - `funciona sin internet`: cargar, esperar a `navigator.serviceWorker.ready`, apagar el servidor, recargar `index.html` y `pantalla.html` → cargan y la Biblia importada sigue.
  - `la lista de precarga coincide con los archivos de la app` (cada archivo de `sw.js` existe y ningún archivo servible falta).
- [ ] **Step 2:** `node --test tests/navegador/` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test && node --test tests/navegador/` → PASS.
- [ ] **Step 5:** Commit `PWA instalable y sin internet`.

### Task 9: Publicar en GitHub Pages

**Files:**
- Create: `herramientas/publicar.sh` — corre `npm test` y las pruebas de navegador; arma en una carpeta temporal **solo** `index.html pantalla.html sw.js manifest.webmanifest js/ css/ fonts/ icons/` más un `.nojekyll`; crea con `git commit-tree` un commit sobre la rama `gh-pages` (sin tocar la rama de trabajo) y la sube con `git push origin gh-pages`. Falla si algún archivo de la precarga de `sw.js` no está en el paquete.
- Create: `README.md` (para el usuario, en español sencillo): qué es, enlace a la app, cómo instalarla en el PC del salón, cómo descargar el EPUB, cómo usarla en la reunión con JW Library y Zoom, atajos de teclado, aviso de que la app no contiene la Biblia y por qué, y "Historial de cambios".

- [ ] **Step 1:** Comprobar que el paquete no contiene texto bíblico: buscar en la rama `gh-pages` una frase del EPUB real (`Esto significa vida eterna`) → sin resultados.
- [ ] **Step 2:** Publicar con `herramientas/publicar.sh`.
- [ ] **Step 3:** Hacer público el repo (autorizado por el usuario): `gh api -X PATCH repos/AXG25/textos-biblicos -f visibility=public`. Activar Pages desde la rama `gh-pages` (carpeta raíz). Si el proxy no permite alguna de las dos, darle al usuario los pasos exactos en GitHub (Settings → General → Change visibility; Settings → Pages → Deploy from a branch → `gh-pages` / `/(root)`).
- [ ] **Step 4:** Verificar: `https://axg25.github.io/textos-biblicos/` responde 200 con `index.html` y `sw.js` responde 200. Prueba real en Chromium contra esa dirección: importar el EPUB real (desde el scratchpad, solo en el navegador de prueba), agregar `Sal 83:18`, abrir la ventana del salón y comprobar texto y cita. Captura para el usuario.
- [ ] **Step 5:** Commit `Publicación en GitHub Pages y guía de uso`, push a la rama.

### Task 10: Revisión final de diseño y documentación

- [ ] **Step 1:** `"/root/.claude/plugins/cache/impeccable/impeccable/4.13.8/skills/impeccable/scripts/impeccable" detect --json --changed` y corregir lo mecánico.
- [ ] **Step 2:** `first-viewport index.html … --capture .impeccable/review` según `new-work.md` §7 y pasar el paquete al subagente `impeccable-finish-reviewer` (capturas de control y salón, contrato, `craft-floor.md`, maqueta elegida). Aplicar su veredicto (una ronda de arreglos si dice `fix`).
- [ ] **Step 3:** Subagente `impeccable-documenter` escribe `DESIGN.md` y `.impeccable/design.json`.
- [ ] **Step 4:** Volver a publicar si hubo cambios; commit `Revisión de diseño y DESIGN.md`; push.
