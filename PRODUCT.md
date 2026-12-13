# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: HTML, CSS y JavaScript sin framework ni paso de compilación, como PWA instalable (manifest + service worker). Es una herramienta pequeña que debe funcionar sin internet en el PC del salón; sin dependencias es más fácil de mantener. Se publica con GitHub Pages (decisión del usuario).

## Users

Hermanos de audio y video (A/V) de congregaciones de los testigos de Jehová, operando el PC del Salón del Reino durante las reuniones. Están atentos a varias cosas a la vez (micrófonos, cámara, Zoom, JW Library) y no son necesariamente técnicos. Su trabajo aquí: poner en la pantalla del salón el texto bíblico que cita el orador, en el momento justo.

## Product Purpose

Que el auditorio (en el salón y por Zoom) lea el texto bíblico que cita el orador sin buscarlo, y que el hermano de A/V lo ponga sin buscarlo en vivo. Éxito: el texto correcto aparece en pantalla en el momento en que el orador lo cita, legible desde el fondo del salón, sin que nunca se vea en pantalla nada distinto del texto.

## Positioning

Muestra la Traducción del Nuevo Mundo (revisión del 2019) que cada PC carga desde su propio EPUB descargado de jw.org; la app nunca contiene ni distribuye el texto. Pensada para el ritmo real de un discurso: lista preparada y textos que surgen en vivo.

## Operating Context

- PC del salón, normalmente Windows, con Chrome o Edge, y una segunda pantalla (TV o proyector) como pantalla extendida.
- Esa misma pantalla se comparte con JW Library, que muestra videos e imágenes durante la reunión: la ventana de textos debe poder quitarse y volver al frente rápido.
- La reunión se transmite por Zoom compartiendo esa pantalla: lo proyectado también lo ven los conectados.
- Los textos llegan de las dos formas: la mayoría antes de la reunión (WhatsApp, papel, bosquejo) y algunos que el orador dice en vivo sin aviso.
- Salón con luz de día o luz artificial; pantalla vista desde varios metros.

## Capabilities and Constraints

- Importa el EPUB oficial `nwt_S.epub` una vez por PC y guarda los versículos en el navegador (IndexedDB). Funciona sin internet después.
- Listas de textos con nombre; agregar por cita escrita ("Jn 3:16", "Mt 24:3-8", "1 Co 13:4, 7") o selector de libro/capítulo/versículos; validación al agregar.
- Agregar y mostrar en vivo en segundos.
- Ventana de proyección separada, a pantalla completa en la segunda pantalla, blanco sobre negro, solo el texto y la cita; letra que se ajusta sola y paginación si no cabe.
- Teclado y mandos de presentación (Av Pág / Re Pág) para pasar textos; pantalla en negro.
- Sin texto bíblico en el repositorio, el paquete ni el servidor.
- Solo español.

## Brand Commitments

- Texto en blanco sobre fondo negro en la pantalla del salón (pedido del usuario).
- Tipografía bonita y legible para la proyección (pedido del usuario).
- No usar el logotipo, marcas ni el estilo gráfico de jw.org como si fuera una app oficial.

## Evidence on Hand

- EPUB real (descargado solo para desarrollo, fuera del repo) para comprobar la estructura y el tamaño de los pasajes.
- No hay capturas ni maquetas previas. No hay testimonios ni datos de uso: no inventarlos.

## Product Principles

1. Lo que sale en la pantalla del salón es sagrado: nunca un menú, un error ni un cursor.
2. El momento en vivo manda: cualquier texto debe poder ponerse en segundos, con una mano en el teclado.
3. Preparar con calma, ejecutar sin pensar: la lista preparada hace que el discurso se maneje con una sola tecla.
4. Errores antes, no durante: una cita mala se detecta al escribirla.
5. Convivir con JW Library y Zoom, no competir con ellos.

## Accessibility & Inclusion

- Proyección legible desde el fondo del salón y en Zoom comprimido: letra grande, alto contraste, sin texto fino.
- Ventana de control usable solo con teclado y con foco visible; textos de interfaz claros y en español sencillo.
