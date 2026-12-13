# Textos bíblicos en pantalla — diseño

Fecha: 2026-12-13 · Estado: aprobado por el usuario ("Dale con la opción 1")

## Para qué es

En los Salones del Reino, el hermano de audio y video (A/V) tiene que poner en la pantalla grande
los textos bíblicos que cita el orador. Hoy los busca en vivo. Esta app le deja **preparar antes una
lista de textos** (libro, capítulo, versículos) y, durante el discurso, **pasarlos uno a uno** en la
pantalla del salón con letra blanca, bonita y legible sobre fondo negro.

Usuario: hermanos de A/V de las congregaciones, en el PC del salón (Windows casi siempre), con una
segunda pantalla (TV o proyector) conectada como pantalla extendida.

## Objetivos

- PWA instalable en PC (Chrome / Edge), que funcione **sin internet** una vez instalada.
- Usa la **Traducción del Nuevo Mundo (revisión del 2019)** en español.
- Listas de textos con nombre, guardadas en el PC; agregar textos rápido escribiendo la cita
  ("Jn 3:16", "Sal 83:18", "Mt 24:3-8", "1 Co 13:4, 7") o escogiéndola en un selector.
- Ventana de proyección a pantalla completa en la segunda pantalla: solo el texto y la cita.
- Manejo con teclado durante la reunión: siguiente / anterior / pantalla en negro.

## No objetivos (por ahora)

- Otras traducciones o idiomas.
- Compartir listas entre PCs o con el orador (se puede añadir después exportando un archivo).
- Imágenes, videos o canciones.
- Cuentas de usuario o servidor con datos.

## Anti-objetivos (sería un fracaso aunque funcione)

- **Que la app o el servidor contengan o distribuyan el texto de la Biblia.** Las condiciones de uso
  de jw.org prohíben distribuir sus textos "con o como parte de cualquier aplicación", incluso
  subirlos a un servidor para que una app los use. La app solo trae el programa; el texto lo pone
  cada PC desde su propia copia.
- Que en plena reunión aparezca algo distinto de lo que el hermano quiere mostrar (menús, avisos,
  cursores, errores, el escritorio de Windows) en la pantalla del salón.
- Que un texto mal escrito o un versículo que no existe se descubra en vivo: se valida al agregarlo.
- Que el texto se vea pequeño o cortado en la pantalla.

## Restricciones

- Sin texto bíblico en el repo, en el paquete de la app ni en el servidor (tampoco en las pruebas:
  se usa un EPUB falso de prueba con texto inventado).
- Funciona offline: el EPUB importado y las listas viven en el navegador del PC (IndexedDB).
- Chrome / Edge en Windows como objetivo principal (son los que instalan PWAs en PC).
- Todo en español.

## Enfoques considerados

1. **Cada PC carga su propia Biblia (elegido).** El hermano descarga una vez el EPUB oficial
   (`nwt_S.epub`, "La Biblia. Traducción del Nuevo Mundo (revisión del 2019)", ~15 MB) de jw.org,
   lo que está permitido para uso personal, y lo abre en la app. La app lo lee en el propio PC y
   guarda solo el texto de los versículos. Escribir una cita muestra el texto al instante.
2. **Pegar el texto a mano.** Se escoge la cita y se pega el texto copiado de JW Library. Cero dudas
   legales, pero más trabajo cada semana y riesgo de errores al copiar. Descartado por el usuario.
3. **Incluir la Biblia dentro de la app.** Lo más cómodo, pero lo prohíben las condiciones de uso
   de jw.org. Descartado.

## Diseño

### Primera vez: cargar la Biblia
- Si el PC no tiene Biblia cargada, la app muestra un paso único: un enlace a la página de descarga
  de jw.org, instrucciones cortas y un botón "Abrir el archivo de la Biblia" (también se puede
  arrastrar el archivo).
- La app descomprime el EPUB en el navegador, lo recorre y guarda en IndexedDB los 66 libros
  (nombre completo y abreviatura tal como vienen en el EPUB), los 1189 capítulos y el texto de cada
  versículo. Después ya no necesita el archivo ni internet.
- Si el archivo no es la Biblia esperada, lo dice claro y no guarda nada.

Estructura del EPUB que se usa (comprobada en `nwt_S.epub` de diciembre de 2025):
- `OEBPS/biblebooknav.xhtml`: los 66 libros con su abreviatura ("Gén.", "1 Sam.", "Juan"…).
- `OEBPS/bibleversenav{libro}_{capítulo}.xhtml`: enlaces `archivo.xhtml#chapter{C}_verse{V}` para
  cada versículo; su `<title>` es el nombre completo del libro.
- En el archivo del capítulo, cada versículo empieza en `<span id="chapter{C}_verse{V}">` y llega
  hasta la marca siguiente. Se quitan: el número de capítulo (`span.w_ch`), los números de versículo
  (`strong > sup`), las llamadas a notas (`a[epub:type=noteref]`), las notas al pie
  (`div.groupFootnote`) y los encabezados que no son versículo (p. ej. "Salmo de David.", que va
  antes de la marca del versículo 1).
- Los párrafos de poesía (`p.sl` / `p.sz`) se guardan como saltos de línea, para que en pantalla
  los Salmos se vean en versos.

### Listas de textos
- Pantalla principal: a la izquierda las listas guardadas ("Discurso 14 dic – Hno. Pérez"); a la
  derecha la lista abierta.
- Agregar un texto: un campo donde se escribe la cita. Entiende nombres completos, las abreviaturas
  del EPUB y formas comunes ("Jn", "Mt", "Sl", "Ap", "1 Co", sin tildes, sin punto); varios
  versículos con guion ("3-8") o comas ("4, 7"). Mientras escribe, muestra una vista previa del
  texto o un aviso si la cita no existe ("Juan solo tiene 21 capítulos").
- Alternativa: selector de libro → capítulo → versículos con botones.
- Cada texto de la lista se puede mover (arrastrar o con teclado), duplicar o borrar.
- Todo se guarda solo en el PC.

### Ventana de proyección
- Botón "Abrir pantalla del salón": abre una segunda ventana que el hermano lleva a la TV y pone en
  pantalla completa (cuando el navegador lo permite, la app la coloca sola en la segunda pantalla
  usando la API de administración de ventanas; si no, se arrastra y se pulsa F11).
- La ventana del salón solo muestra: el texto en blanco sobre negro, con el número de versículo
  pequeño, y la cita abajo ("Juan 3:16"). Sin cursor ni controles. Cuando no hay nada, negro total.
- La ventana de control y la del salón se hablan por `BroadcastChannel`; la de control muestra una
  miniatura de lo que está en pantalla ("EN PANTALLA").
- La letra se ajusta sola al tamaño de la pantalla: tan grande como quepa, con un mínimo legible.
  Si un pasaje no cabe con ese mínimo, se parte en varias páginas ("1/2") que se pasan con las
  mismas teclas.

### Durante la reunión
- `→` / `Espacio` / `Av Pág`: siguiente (página o texto). `←` / `Re Pág`: anterior.
- `B` o `.`: pantalla en negro / volver a mostrar.
- Clic en un texto de la lista: mostrarlo.
- El texto que está en pantalla y el siguiente se distinguen claramente en la lista.
- (Los mandos de presentación inalámbricos envían Av Pág / Re Pág, así que también funcionan.)

### Dónde vive
- Página estática publicada con **GitHub Pages** en `https://axg25.github.io/textos-biblicos/`
  (decisión del usuario: no en su VPS). El repo pasa a ser público para eso (autorizado por el
  usuario): no contiene texto bíblico, solo el programa.

## Lo decidido por el usuario
- Opción 1 (EPUB cargado en cada PC).
- Blanco sobre negro, tipografía bonita.
- Usar las skills de diseño y de experiencia de usuario para la interfaz.
- Estilo visual A "Libreto" (el usuario lo eligió al final, en lugar de B "Texto del año"): hoja clara con la lista como guion numerado, riel oscuro de pestañas de color, la TV y el mando a la derecha; en la TV, Literata alineada a la izquierda y la cita en cursiva abajo a la derecha.
- Publicar con GitHub Pages, no en el VPS; repo público.

## Lo que queda al constructor
- Tipografía y diseño visual concreto de ambas ventanas (con la skill de diseño).
- Formato exacto del parser de citas y alias de libros.
