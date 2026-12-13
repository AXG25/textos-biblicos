---
name: Textos bíblicos
description: Libreto del apuntador para poner textos bíblicos en la pantalla del salón.
colors:
  papel: "#F6F7F4"
  blanco: "#FFFFFF"
  piedra: "#ECEEEA"
  tinta: "#22262B"
  tinta-2: "#2F343A"
  gris: "#5C6268"
  gris-2: "#6A6F75"
  filete: "#DADDDF"
  filete-2: "#E3E5E6"
  borde: "#C9CCCF"
  riel: "#121314"
  riel-texto: "#C9CACB"
  riel-gris: "#8B8E91"
  rojo-en-pantalla: "#D2342C"
  amarillo-en-espera: "#FFD60A"
  amarillo-texto: "#7A6000"
  error-ladrillo: "#B3261E"
  verde-conectada: "#2E9E4F"
  tv-negro: "#000000"
  tv-texto: "#F4F4F0"
  tv-cita: "#BDBDB6"
  tv-versiculo: "#8E8E88"
typography:
  tv-texto:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "8.5vh"
    fontWeight: 400
    lineHeight: 1.42
    letterSpacing: "-0.005em"
  tv-cita:
    fontFamily: "Literata, Georgia, serif"
    fontSize: "clamp(3cqh, calc(var(--px) * 0.66), 4.4cqh)"
    fontWeight: 400
  titulo-bienvenida:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  titulo-lista:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    letterSpacing: "-0.01em"
  cuerpo:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  boton:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
  rotulo:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    letterSpacing: "0.12em"
  cita-campo:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "18px"
    fontWeight: 700
  cita-fila:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "17px"
    fontWeight: 700
  marca-nombre:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "15px"
    fontWeight: 700
    letterSpacing: "0.04em"
  numero:
    fontFamily: "Courier Prime, Courier New, monospace"
    fontSize: "14px"
    fontWeight: 700
    fontFeature: "tnum"
rounded:
  marca: "3px"
  tv: "4px"
  control: "6px"
  campo: "8px"
  circulo: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  fila: "14px"
  riel: "22px"
  mando: "28px"
  hoja: "34px"
components:
  boton:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.tinta}"
    typography: "{typography.boton}"
    rounded: "{rounded.control}"
    padding: "9px 14px"
    height: "40px"
  boton-hover:
    backgroundColor: "#F0F1EE"
  boton-tinta:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.control}"
    padding: "9px 14px"
  boton-tinta-hover:
    backgroundColor: "{colors.tinta-2}"
  boton-peligro:
    backgroundColor: "{colors.error-ladrillo}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.control}"
  boton-suave:
    backgroundColor: "transparent"
    textColor: "{colors.gris}"
    rounded: "{rounded.control}"
  campo-cita:
    backgroundColor: "{colors.blanco}"
    textColor: "{colors.tinta}"
    typography: "{typography.cita-campo}"
    rounded: "{rounded.campo}"
    padding: "0 14px"
  fila:
    textColor: "{colors.tinta}"
    padding: "12px 14px"
    height: "60px"
  numero:
    textColor: "#4B5056"
    typography: "{typography.numero}"
    rounded: "{rounded.circulo}"
    size: "32px"
  numero-en-pantalla:
    backgroundColor: "{colors.rojo-en-pantalla}"
    textColor: "{colors.blanco}"
  numero-en-espera:
    backgroundColor: "{colors.amarillo-en-espera}"
    textColor: "{colors.tinta}"
  insignia-nuevo:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.blanco}"
    rounded: "{rounded.marca}"
    padding: "2px 6px"
  tarjeta-en-espera:
    backgroundColor: "{colors.blanco}"
    rounded: "{rounded.tv}"
    padding: "12px 14px"
  pestana:
    textColor: "{colors.riel-texto}"
    padding: "11px 22px 11px 30px"
  pestana-actual:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
  tv-espejo:
    backgroundColor: "{colors.tv-negro}"
    textColor: "{colors.tv-texto}"
    rounded: "{rounded.tv}"
---

# Design System: Textos bíblicos

## Overview
**Creative North Star: "El libreto del apuntador"**

La ventana de control se lee como el guion numerado de un apuntador de teatro: la lista de textos va de arriba abajo, numerada y mecanografiada, y a la derecha están la TV del salón y el mando. El hermano de A/V sabe siempre en qué punto va (rojo: lo que ve el auditorio; amarillo: lo que sale al pulsar) sin buscar nada. Papel claro en el centro, un riel oscuro con pestañas de color como los separadores de una carpeta, y una columna gris piedra para la pantalla y los botones.

La pantalla del salón es otro mundo y es sagrada: negro puro, el texto en Literata blanca alineada a la izquierda y la cita en cursiva abajo a la derecha. Nada más sale nunca en ella. Se rechaza expresamente el programa de proyección gris de tres paneles con miniaturas, y cualquier parecido con el estilo gráfico de jw.org.

Esta versión se eligió entre tres maquetas hechas a mano (estilo A, "Libreto"); el sistema describe lo que se construyó, no la maqueta.

**Key Characteristics:**
- Filas que nunca se mueven al cambiar de estado: el estado se pinta en su sitio.
- Dos colores de estado con un solo significado cada uno: rojo = en pantalla, amarillo = en espera.
- Citas en máquina de escribir (Courier Prime), interfaz en Atkinson Hyperlegible, la Biblia en Literata.
- Plano: sin sombras de profundidad; filetes grises finos y anillos de color como marco.
- Casi sin movimiento: el cambio de texto en la TV es instantáneo.

## Colors
Papel y tinta neutros con dos colores de semáforo reservados para el estado de la TV; el negro de la TV es absoluto.

### Primary
- **Rojo en pantalla** (#D2342C): solo significa "esto es lo que ve el auditorio ahora". Número relleno de la fila en pantalla, su marca lateral, la palabra "En pantalla" de la columna Estado y del rótulo de la columna derecha, el marco de 4px de la copia de la TV, el cursor del campo de cita y el punto del icono de la app.
- **Amarillo en espera** (#FFD60A): solo significa "esto sale al pulsar Mostrar siguiente". Número relleno de la fila en espera (borde #E2B900), su marca lateral, el lavado de resaltador de la fila (#FFE45C55 → #FFE45C10 → transparente) y el borde izquierdo de la tarjeta "En espera". El texto de estado sobre claro va en **amarillo texto** (#7A6000), nunca en el amarillo puro.

### Secondary
- **Error ladrillo** (#B3261E): errores de cita junto al campo (borde del campo, línea de aviso), aviso de importación y el botón de peligro (hover #9C2019). Caja de aviso en bienvenida: fondo #FBEDEC, borde #E6B4B0.
- **Verde conectada** (#2E9E4F): solo el punto de estado "ventana del salón abierta". En el riel, el estado de la Biblia cargada va en #9FD8A8.

### Neutral
- **Papel** (#F6F7F4): fondo de la hoja central y de la pestaña actual.
- **Blanco** (#FFFFFF): botones, campo de cita, tarjetas y filas en pantalla / en espera.
- **Piedra** (#ECEEEA): columna derecha (la TV y el mando) y hover de botones suaves e iconos.
- **Tinta** (#22262B) y **tinta 2** (#2F343A): texto principal, botón principal y su hover, insignia "Nuevo", foco.
- **Gris** (#5C6268) y **gris 2** (#6A6F75): texto secundario, resúmenes, rótulos y estado "Mostrado".
- **Filete** (#DADDDF), **filete 2** (#E3E5E6) y **borde** (#C9CCCF): líneas de tabla, separadores y bordes de control.
- **Riel** (#121314) con **riel texto** (#C9CACB) y **riel gris** (#8B8E91): la columna izquierda oscura.
- **TV**: negro (#000000), texto (#F4F4F0), cita (#BDBDB6), número de versículo (#8E8E88).
- **Colores de lista** (datos, no marca): #F2C230, #4C8DF6, #3FA34D, #E8772E, #9B6BD8, #26A69A, asignados en orden al separador de cada pestaña.

### Named Rules
**The Un Color, Un Significado Rule.** El rojo #D2342C aparece solo para "en pantalla" (y el punto del icono que lo cita); el amarillo #FFD60A solo para "en espera"; #B3261E solo para errores. Prueba: si quitas el estado, el color desaparece de la pantalla.

**The TV Sagrada Rule.** La ventana del salón solo lleva negro #000000, texto #F4F4F0, versículo #8E8E88 y cita #BDBDB6. Ningún color de la interfaz entra en ella.

## Typography
**Fuente de la TV:** Literata (variable 200–900 + cursiva 400; Georgia de reserva), con `font-optical-sizing: none` para usar el mismo corte a cualquier tamaño, sin trazos finos de titular.
**Fuente de interfaz:** Atkinson Hyperlegible 400/700 (system-ui de reserva): pensada para leerse a la primera.
**Fuente de cita:** Courier Prime 400/700 (Courier New de reserva): las citas y el nombre de la app, mecanografiados como en un libreto.

Todas autoalojadas en `fonts/` (SIL OFL 1.1, subconjunto latino) con `font-display: block`, para funcionar sin internet.

### Hierarchy
- **Texto de la TV** (Literata 400, de 8.5% a 4.5% de la altura de pantalla, interlineado 1.42, tracking -0.005em, `text-wrap: pretty`): el versículo; número de versículo a 0.5em en #8E8E88.
- **Cita de la TV** (Literata cursiva 400, 0.66 del tamaño del texto, entre 3% y 4.4% de la altura): abajo a la derecha, una sola línea con puntos suspensivos.
- **Título de bienvenida** (Atkinson 700, 30px, 1.2, -0.01em).
- **Título de la lista** (Atkinson 700, 24px, -0.01em): editable en su sitio.
- **Cuerpo** (Atkinson 400, 15px/1.4); entrada de bienvenida 16px/1.5 a 60ch; ayudas 12–13px.
- **Botón** (Atkinson 700, 14px; botón grande 16px).
- **Rótulo** (Atkinson 700, 11px, mayúsculas, 0.12em, gris 2): solo nombre de panel o cabecera de columna.
- **Cita en el campo** (Courier Prime 700, 18px); placeholder en Atkinson 400 16px #80858B.
- **Cita en la fila** (Courier Prime 700, 17px); en la tarjeta "En espera" 16px; en el selector 17px.
- **Nombre de la app** (Courier Prime 700, 15px, mayúsculas, 0.04em, blanco sobre el riel).
- **Número de fila** (Courier Prime 700, 14px, cifras tabulares, en círculo de 32px).

### Named Rules
**The Máquina de Escribir Rule.** Toda cita bíblica en la ventana de control va en Courier Prime 700; el texto bíblico mismo solo aparece en Literata, en la TV y en su copia.

## Layout
- **Ventana de control:** rejilla de tres columnas a toda la altura: riel 264px · hoja `minmax(0, 1fr)` · columna derecha `clamp(340px, 27vw, 420px)`. Solo el riel y la hoja en la bienvenida. Por debajo de 1180px: 220px · 1fr · 320px, la hoja a 24px de margen y se oculta la ayuda del campo.
- **Rejilla de fila** (cabecera y filas): asa 22px · número 32px · cita `minmax(130px, 200px)` · inicio del texto `minmax(0, 1fr)` · estado 150px · acciones 70px, con 12px entre columnas (10px estrecho). Fila de 60px mínimo, relleno 12px 14px, filete inferior #E3E5E6.
- **Ritmo:** riel con 22px de margen lateral; hoja 26px 34px 40px; columna derecha 26px 28px 20px con 14px entre bloques; botones del mando en rejilla 1fr · 1.6fr con 10px.
- **TV:** relleno 6% arriba, 8.85% a los lados, 5% abajo (unidades de contenedor); el bloque texto + cita se centra en vertical y, si no cabe, se pega arriba. Tamaño: el mayor entre 8.5% y 4.5% de la altura con el que caben todas las páginas (búsqueda binaria); si no cabe a 4.5%, se pagina por versículos (y se parte un versículo solo si es necesario) y el estado muestra "En pantalla · 2/5".
- **Copia de la TV:** caja 16:9 que escala el mismo lienzo de la ventana del salón, así la copia es exacta.

## Elevation & Depth
Plano. No hay sombras de profundidad; la jerarquía sale del tono (riel oscuro, papel, piedra, blanco) y de filetes de 1px.

**Shadow Vocabulary:**
- `0 0 0 1px #C9CCCF`: marco de la copia de la TV en reposo.
- `0 0 0 4px #D2342C`: marco de la copia cuando hay texto en pantalla.
- `0 0 0 3px #22262B22`: foco del campo de cita.
- `inset 0 ±3px 0 #22262B`: línea de soltar al arrastrar una fila.

## Shapes
Esquinas suaves y pequeñas: 3px (insignia "Nuevo", teclas, separadores de pestaña), 4px (TV y tarjeta "En espera"), 6px (botones, casillas, botones de icono), 8px (campo de cita, panel "Elegir libro"), círculo (número de fila, puntos de estado). El campo de cita es el único control con borde de 2px en tinta. Las teclas `kbd` llevan borde inferior de 2px. Iconos: trazo de 1.75 sobre 16×16, extremos redondos, `currentColor`, definidos como `<symbol>` SVG en `index.html`.

## Components
**Botones.** Grandes y claros. Base: blanco, borde #C9CCCF, 40px de alto (48px en el mando y junto al campo), 9px 14px, radio 6px, Atkinson 700 14px; hover #F0F1EE con borde #B5B9BD; activo #E6E8E4; deshabilitado al 45%. **Tinta** (principal, "Mostrar siguiente" a 16px): #22262B, hover #2F343A, activo #3A4048. **Peligro**: #B3261E, hover #9C2019, solo en la confirmación en línea de "Borrar lista". **Suave**: sin borde ni fondo, gris, hover piedra. **Icono**: 32×32, transparente, hover piedra; las acciones de fila aparecen al pasar el ratón o con foco. "Pantalla en negro" con `aria-pressed="true"` pasa a tinta. Foco: contorno 2px tinta a 2px (claro #F6F7F4 en el riel).

**Campo de cita.** Borde 2px tinta, radio 8px, fondo blanco, Courier Prime 700 18px, cursor rojo. Con error: borde #B3261E y debajo la línea de aviso en ladrillo 700 13px con icono; con cita válida: vista previa con la cita en Courier y el inicio recortado.

**Fila de la lista** (firma). Estados, siempre en su sitio:
- **normal:** número en círculo gris (#9AA0A6 / #4B5056).
- **mostrado:** todo al 55% salvo el estado, "Mostrado" en gris 2.
- **en-pantalla:** fondo blanco, marca lateral roja de 8px fuera de la fila (-10px), número relleno rojo, estado rojo.
- **en-espera:** lavado amarillo de resaltador, marca lateral amarilla, número relleno amarillo con borde #E2B900, estado #7A6000.
- **en-vivo:** estado "En vivo" en tinta. Un texto agregado en vivo lleva la insignia **Nuevo** (tinta, blanco, 10px 700 mayúsculas 0.1em, radio 3px) junto a la cita hasta que se muestra.
- Arrastrar: fila al 40% y línea de soltar de 3px; también Alt+↑/↓.

**Pestañas del riel.** Separador de carpeta de 8px a la izquierda con el color de la lista; hover #1C1E20; la actual pasa a papel con tinta 700. "Nueva lista" con borde discontinuo #4A4C4F.

**Copia de la TV.** Tres estados: **cerrada** (la ventana del salón no está abierta: velo negro al 82% con aviso y botón "Abrir pantalla del salón"; debajo, la diapositiva que saldrá, borrosa 2px al 45%), **en-pantalla** (marco rojo 4px y la marca "En pantalla" con punto rojo en el rótulo) y **negro** (copia negra; la marca dice "En negro" en tinta).

**Tarjeta "En espera".** Blanca, filete 1px, borde izquierdo amarillo de 8px, radio 4px; cita en Courier 700 16px (con "· 2/5" si pagina) y dos líneas del inicio; vacía, el borde izquierdo pasa a filete.

**Selector "Elegir libro…".** Panel blanco en línea (radio 8px) con rejillas de casillas (libros 104px, números 44px en Courier); casilla elegida en tinta.

**Ventana del salón.** Negro puro, sin cursor cuando está quieta, sin selección de texto. Texto a la izquierda en #F4F4F0, cita en cursiva abajo a la derecha en #BDBDB6. El único otro elemento es la ayuda centrada (Atkinson, #BDBDB6) para colocarla en la TV, que desaparece en pantalla completa o al mostrar un texto.

**Movimiento.** Prácticamente ninguno: solo transiciones de 0.12s ease-out en el fondo/borde de los botones y en la aparición de las acciones de fila. Con `prefers-reduced-motion: reduce` se anulan todas. La TV cambia de texto al instante, sin fundidos.

**Icono de la app.** Una "T" en Courier Prime 700 color papel sobre un cuadrado #121314 de esquinas al 22%, con un punto rojo #D2342C; versión maskable a sangre. Se dibuja en `herramientas/icono.html` y se fotografía con `herramientas/hacer-iconos.mjs` a `icons/` (192, 512, maskable 512). Manifest: fondo #F6F7F4, tema #121314.

## Do's and Don'ts
### Do:
- **Do** reservar #D2342C para "en pantalla" y #FFD60A para "en espera", siempre juntos con su palabra ("En pantalla", "En espera").
- **Do** reestilizar la fila en su sitio al cambiar de estado; nunca reordenar.
- **Do** escribir toda cita en Courier Prime 700 y la interfaz en Atkinson Hyperlegible.
- **Do** mantener la TV en #000000 con Literata #F4F4F0 a la izquierda, `font-optical-sizing: none`, entre 8.5% y 4.5% de la altura, y paginar antes de bajar de 4.5%.
- **Do** usar texto de prueba ("Texto de prueba") en ejemplos, capturas de documentación y medidores; nunca texto bíblico real en el repositorio.
- **Do** mantener el foco visible (2px tinta) y botones de 40–48px.

### Don't:
- **Don't** poner en la ventana del salón nada distinto del texto y su cita: ni menús, ni errores, ni cursor, ni colores de interfaz.
- **Don't** centrar el texto de la TV ni usar trazos finos de titular.
- **Don't** añadir sombras de profundidad, fundidos ni animaciones al cambio de texto.
- **Don't** usar el rótulo en mayúsculas (11px, 0.12em) como antetítulo sobre un título; solo nombra paneles y columnas.
- **Don't** extender las marcas laterales de color (8px) fuera de los tres usos elegidos por el usuario en la maqueta: pestañas del riel, fila en pantalla / en espera y tarjeta "En espera".
- **Don't** usar el logotipo, la marca ni el estilo gráfico de jw.org.
