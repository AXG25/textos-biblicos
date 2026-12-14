// Lee la Biblia del EPUB oficial de jw.org (nwt_S.epub) que importa cada PC.
// La app no trae ni guarda en el servidor ningún texto bíblico: todo sale de aquí,
// en el navegador del usuario.
//
// shortcut: regex sobre XHTML generado (es muy regular); si jw.org cambia el formato, pasar a DOMParser.
import { abrirZip } from './zip.js';

export const MENSAJE_ARCHIVO_MALO =
  'Este archivo no parece ser la Biblia «Traducción del Nuevo Mundo (revisión del 2019)». Descárgala de jw.org en formato EPUB.';

const malo = () => new Error(MENSAJE_ARCHIVO_MALO);

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decodificar = (t) => t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
  e[0] !== '#' ? (ENTIDADES[e.toLowerCase()] ?? m)
    : String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)));

/** Texto plano de un trozo de XHTML de un versículo; null si queda vacío. */
function limpiarVersiculo(html) {
  const t = decodificar(html
    .replace(/[\r\n]+/g, ' ')
    .replace(/<span class="w_ch">[\s\S]*?<\/span>/g, '')                 // número de capítulo
    .replace(/<strong><sup>\d+<\/sup><\/strong>/g, '')                    // número de versículo
    .replace(/<a [^>]*epub:type="noteref"[^>]*>[\s\S]*?<\/a>/g, '')      // llamada a nota (*)
    .replace(/<\/p>\s*(?=<p\b[^>]*class="[^"]*\b(?:sl|sz)\b)/g, '\n')    // otro verso de poesía
    .replace(/<\/p>/g, ' ')                                               // otro párrafo de prosa
    .replace(/<[^>]+>/g, ''))
    // Los espacios duros solo se respetan entre cifras ("1 000"); si no, que la línea pueda partirse.
    .replace(/[  ]/g, (m, i, s) => (/\d/.test(s[i - 1] ?? '') && /\d/.test(s[i + 1] ?? '') ? ' ' : ' '));
  const lineas = t.split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  return lineas.length ? lineas.join('\n') : null;
}

/** Prepara un archivo de capítulo: sin notas al pie ni párrafos que no son versículos. */
function prepararArchivo(html) {
  const s = html.split('<div class="groupFootnote">')[0]
    .replace(/<p\b[^>]*class="[^"]*\b(?:ss|sw|w_navigation)\b[^"]*"[^>]*>[\s\S]*?<\/p>/g, '');
  const marcas = [...s.matchAll(/<span id="chapter(\d+)(?:_verse(\d+))?"><\/span>/g)]
    .map((m) => ({ id: m[2] ? `${m[1]}:${m[2]}` : m[1], desde: m.index, largo: m[0].length }));
  return { s, marcas };
}

/** Lee el EPUB y devuelve { libros, capitulos }. `alAvanzar(fracción)` informa el progreso. */
export async function leerBiblia(bytes, alAvanzar = () => {}) {
  let zip;
  try { zip = abrirZip(bytes); } catch { throw malo(); }
  if (!zip.nombres.includes('OEBPS/biblebooknav.xhtml')) throw malo();

  // Los 66 libros, en orden, con la abreviatura que trae el propio EPUB.
  const indice = await zip.texto('OEBPS/biblebooknav.xhtml');
  const cuerpo = indice.slice(indice.indexOf('<body'));
  const abrevs = [...cuerpo.matchAll(/<a\s[^>]*href="[^"]+"[^>]*>([\s\S]*?)<\/a>/g)]
    .map((m) => decodificar(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim());
  if (abrevs.length !== 66) throw malo();

  const capitulosDe = new Map();
  for (const nombre of zip.nombres) {
    const m = /^OEBPS\/bibleversenav(\d+)_(\d+)\.xhtml$/.exec(nombre);
    if (m) capitulosDe.set(+m[1], Math.max(capitulosDe.get(+m[1]) ?? 0, +m[2]));
  }
  for (let n = 1; n <= 66; n++) if (!capitulosDe.get(n)) throw malo();
  const total = [...capitulosDe.values()].reduce((a, b) => a + b, 0);

  const libros = [];
  const capitulos = {};
  const archivos = new Map();
  let hechos = 0;
  for (let n = 1; n <= 66; n++) {
    const cuantos = capitulosDe.get(n);
    let nombre = '';
    for (let c = 1; c <= cuantos; c++) {
      const nav = await zip.texto(`OEBPS/bibleversenav${n}_${c}.xhtml`);
      if (c === 1) nombre = decodificar(/<title>([\s\S]*?)<\/title>/.exec(nav)?.[1] ?? '').trim();
      const enlaces = [...nav.matchAll(new RegExp(`href="([^"#]+)#chapter${c}_verse(\\d+)"`, 'g'))];
      const versos = [];
      for (const [, archivo, v] of enlaces) {
        if (!archivos.has(archivo)) archivos.set(archivo, prepararArchivo(await zip.texto('OEBPS/' + archivo)));
        const { s, marcas } = archivos.get(archivo);
        const k = marcas.findIndex((m) => m.id === `${c}:${v}`);
        if (k < 0) continue;
        const desde = marcas[k].desde + marcas[k].largo;
        versos[v - 1] = limpiarVersiculo(s.slice(desde, marcas[k + 1]?.desde ?? s.length));
      }
      capitulos[`${n}.${c}`] = Array.from(versos, (t) => t ?? null);
      alAvanzar(++hechos / total);
    }
    if (!nombre) throw malo();
    libros.push({ n, nombre, abrev: abrevs[n - 1], capitulos: cuantos });
  }
  // La misma Biblia de jw.org en otro idioma tiene la misma estructura: se comprueba que sea la española.
  if (libros[0].nombre !== 'Génesis' || libros[64].nombre !== 'Judas') throw malo();
  return { libros, capitulos };
}
