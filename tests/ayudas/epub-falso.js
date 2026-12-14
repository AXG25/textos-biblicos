// EPUB falso con la misma estructura que nwt_S.epub de jw.org, pero con texto
// inventado: las pruebas nunca usan ni guardan texto bíblico real.
import { crearZip } from './zip.js';

// [abreviatura, nombre] en el orden de biblebooknav.xhtml (son datos, no texto bíblico).
export const LIBROS = [
  ['Gén.', 'Génesis'], ['Éx.', 'Éxodo'], ['Lev.', 'Levítico'], ['Núm.', 'Números'], ['Deut.', 'Deuteronomio'],
  ['Jos.', 'Josué'], ['Juec.', 'Jueces'], ['Rut', 'Rut'], ['1 Sam.', '1 Samuel'], ['2 Sam.', '2 Samuel'],
  ['1 Rey.', '1 Reyes'], ['2 Rey.', '2 Reyes'], ['1 Crón.', '1 Crónicas'], ['2 Crón.', '2 Crónicas'], ['Esd.', 'Esdras'],
  ['Neh.', 'Nehemías'], ['Est.', 'Ester'], ['Job', 'Job'], ['Sal.', 'Salmos'], ['Prov.', 'Proverbios'],
  ['Ecl.', 'Eclesiastés'], ['Cant.', 'El Cantar de los Cantares'], ['Is.', 'Isaías'], ['Jer.', 'Jeremías'], ['Lam.', 'Lamentaciones'],
  ['Ezeq.', 'Ezequiel'], ['Dan.', 'Daniel'], ['Os.', 'Oseas'], ['Joel', 'Joel'], ['Amós', 'Amós'],
  ['Abd.', 'Abdías'], ['Jon.', 'Jonás'], ['Miq.', 'Miqueas'], ['Nah.', 'Nahúm'], ['Hab.', 'Habacuc'],
  ['Sof.', 'Sofonías'], ['Ageo', 'Ageo'], ['Zac.', 'Zacarías'], ['Mal.', 'Malaquías'], ['Mat.', 'Mateo'],
  ['Mar.', 'Marcos'], ['Luc.', 'Lucas'], ['Juan', 'Juan'], ['Hech.', 'Hechos'], ['Rom.', 'Romanos'],
  ['1 Cor.', '1 Corintios'], ['2 Cor.', '2 Corintios'], ['Gál.', 'Gálatas'], ['Efes.', 'Efesios'], ['Filip.', 'Filipenses'],
  ['Col.', 'Colosenses'], ['1 Tes.', '1 Tesalonicenses'], ['2 Tes.', '2 Tesalonicenses'], ['1 Tim.', '1 Timoteo'], ['2 Tim.', '2 Timoteo'],
  ['Tito', 'Tito'], ['Filem.', 'Filemón'], ['Heb.', 'Hebreos'], ['Sant.', 'Santiago'], ['1 Ped.', '1 Pedro'],
  ['2 Ped.', '2 Pedro'], ['1 Juan', '1 Juan'], ['2 Juan', '2 Juan'], ['3 Juan', '3 Juan'], ['Jud.', 'Judas'],
  ['Apoc.', 'Apocalipsis'],
];
const UN_CAPITULO = new Set([31, 57, 63, 64, 65]);

// Capítulos y versículos de cada libro: por defecto 2 capítulos de 3 versículos.
function forma(n) {
  const caps = (cuantos, versos) => Array.from({ length: cuantos }, () => versos);
  if (UN_CAPITULO.has(n)) return [n === 65 ? 25 : 3];
  if (n === 19) { const s = caps(150, 6); s[82] = 18; s[118] = 176; return s; }   // Salmos
  if (n === 40) { const s = caps(28, 15); s[16] = 22; return s; }                  // Mateo
  if (n === 43) { const s = caps(21, 5); s[2] = 36; s[7] = 20; return s; }         // Juan
  if (n === 46) return caps(16, 8);                                                // 1 Corintios
  if (n === 66) return caps(22, 5);                                                // Apocalipsis
  return caps(2, 3);
}

const xhtml = (titulo, cuerpo) =>
  `<?xml version="1.0" encoding="utf-8" ?>\n<html dir="ltr" xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="es">\n<head>\n<meta charset="utf-8" />\n<title>${titulo}</title>\n</head>\n<body dir="ltr" class="jwac pub-nwt">${cuerpo}</body>\n</html>`;

const marca = (c, v) => (v === 1 && c > 0
  ? `<span id="chapter${c}"></span><span id="chapter${c}_verse1"></span><span class="w_ch"><strong>${c}</strong> </span>`
  : `<span id="chapter${c}_verse${v}"></span><strong><sup>${v}</sup></strong> `);
const nota = (i) => `<span id="footnotesource${i}"></span><a epub:type="noteref" href="#footnote${i}">*</a>`;

/** Contenido de un capítulo y la lista de versículos que existen. */
function capitulo(n, abrev, c, versos) {
  const nombreLibro = LIBROS[n - 1][1];
  let existen = Array.from({ length: versos }, (_, i) => i + 1);
  if (n === 43 && c === 8) existen = existen.filter((v) => v >= 12);   // Juan 8 empieza en el 12
  const texto = (v) => (n === 19 && c === 119
    ? `Texto de prueba largo ${abrev} ${c}:${v} ` + 'con muchas palabras inventadas para llenar la pantalla '.repeat(3).trim() + '.'
    : `Texto de prueba ${abrev} ${c}:${v}.`);
  const notas = [];
  let cuerpo = `<p class="w_navigation w_biblebookname"><a href="biblebooknav.xhtml">${nombreLibro}</a>  <a href="biblechapternav${n}.xhtml">${c}</a> : <a href="bibleversenav${n}_${c}.xhtml">1 - ${versos}</a></p>\n`;

  if (n === 19 && c === 3) {
    cuerpo += '<p id="p1" class="p1 ss">LIBRO PRIMERO</p>\n<p id="p2" class="p2 sw">Encabezado de prueba.</p>\n'
      + `<p id="p3" class="p3 sl">${marca(3, 1)}Primer verso de prueba,</p>\n<p class="p4 sz">segundo verso de prueba.</p>\n`
      + `<p id="p5" class="p5 sl"><span id="chapter3_verse2"></span> <strong><sup>2</sup></strong> Otro verso,</p><p class="p5 sz">y su continuación.${nota(9)}</p>\n`;
    notas.push(9);
    for (let v = 3; v <= versos; v++) cuerpo += `<p class="p6 sb">${marca(3, v)}${texto(v)}</p>\n`;
  } else {
    let parrafo = '';
    for (const v of existen) {
      let t = texto(v);
      if (n === 1 && c === 1 && v === 1) t = 'Hay 1 000 cosas de prueba.';
      if (n === 1 && c === 1 && v === 2) t = `Primera parte.${nota(1)}</p>\n<p class="p8 sb">Segunda parte.`, notas.push(1);
      if (n === 40 && c === 17 && v === 21) t = nota(5), notas.push(5);
      const inicio = v === existen[0]
        ? `<span id="chapter${c}"></span><span id="chapter${c}_verse${v}"></span><span class="w_ch"><strong>${c}</strong> </span>`
        : marca(c, v);
      parrafo += inicio + t + ' ';
      if (v % 3 === 0) { cuerpo += `<p class="p7 sb">${parrafo.trim()}</p>\n`; parrafo = ''; }
    }
    if (parrafo) cuerpo += `<p class="p7 sb">${parrafo.trim()}</p>\n`;
  }
  if (notas.length) {
    cuerpo += '<div class="groupFootnote">' + notas.map((i) =>
      `<aside epub:type="footnote"><div epub:type="footnote" id="footnote${i}"><p><a href="#footnotesource${i}">^ <span class="footnoteref">${abrev} ${c}</span></a> Nota de prueba que no es texto.</p></div></aside>`).join('\n') + '</div>\n';
  }
  return { html: xhtml(`${nombreLibro} ${c}`, cuerpo), existen };
}

/** Bytes de un EPUB falso. `sinLibro` quita un libro (para probar archivos que no sirven). */
export function crearEpubFalso({ sinLibro, ingles = false } = {}) {
  const archivos = { 'mimetype': 'application/epub+zip', 'META-INF/container.xml': '<container/>' };
  const enlaces = [];
  LIBROS.forEach(([abrev, nombreEs], i) => {
    const n = i + 1;
    if (n === sinLibro) return;
    // Misma Biblia de jw.org pero en inglés (nwt_E.epub): debe rechazarse.
    const nombre = ingles ? ({ 1: 'Genesis', 65: 'Jude' }[n] ?? nombreEs) : nombreEs;
    const caps = forma(n);
    const celdas = [];
    caps.forEach((versos, j) => {
      const c = j + 1;
      const archivo = `libro${n}-cap${c}.xhtml`;
      const { html, existen } = capitulo(n, abrev, c, versos);
      archivos[`OEBPS/${archivo}`] = html;
      archivos[`OEBPS/bibleversenav${n}_${c}.xhtml`] = xhtml(nombre,
        `<h2 class="w_navigation w_bibleVerse"><a href="biblebooknav.xhtml">${nombre}</a>  <a href="biblechapternav${n}.xhtml">${c}</a></h2>\n<table class="w_navigation w_bibleVerse"><tr>`
        + existen.map((v) => `<td class="w_navigation w_bibleVerse"><a href="${archivo}#chapter${c}_verse${v}">${v}</a></td>`).join(' ')
        + '</tr></table>');
      celdas.push(`<td><a href="${archivo}">${c}</a></td>`);
    });
    if (!UN_CAPITULO.has(n)) archivos[`OEBPS/biblechapternav${n}.xhtml`] = xhtml(nombre, `<table>${celdas.join('')}</table>`);
    const destino = UN_CAPITULO.has(n) ? `libro${n}-cap1.xhtml` : `biblechapternav${n}.xhtml`;
    enlaces.push(`<td class="w_navigation w_bibleBook"> <a href="${destino}">${abrev.replace(' ', ' ')}</a></td>`);
  });
  archivos['OEBPS/biblebooknav.xhtml'] = xhtml('Libros', `<table class="w_navigation w_bibleBook"><tr>${enlaces.join('')}</tr></table>`);
  return crearZip(archivos);
}
