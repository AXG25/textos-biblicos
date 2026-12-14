// Entiende citas escritas a mano ("Jn 3:16", "1 Co 13:4, 7", "Sal 23") y las
// convierte en { libro, capitulo, versiculos }. También les pone nombre bonito.

const EJEMPLO = 'Escribe una cita, por ejemplo: Jn 3:16';

// Abreviaturas comunes que no vienen en el EPUB.
const ALIAS = {
  gn: 1, ex: 2, lv: 3, nm: 4, dt: 5, jue: 7, rt: 8, sl: 19, sal: 19, pr: 20, ec: 21, cnt: 22, cantares: 22,
  is: 23, jer: 24, ez: 26, dn: 27, os: 28, mi: 33, hab: 35, sof: 36, zac: 38, mal: 39, mt: 40, mr: 41, mc: 41,
  lc: 42, lu: 42, jn: 43, hch: 44, ro: 45, rm: 45, ga: 48, ef: 49, fil: 50, flp: 50, col: 51, '1ts': 52,
  '2ts': 53, '1tm': 54, '2tm': 55, tit: 56, flm: 57, heb: 58, stg: 59, snt: 59, '1p': 60, '1pe': 60, '2p': 61,
  '2pe': 61, '1jn': 62, '2jn': 63, '3jn': 64, jud: 65, ap: 66, rev: 66, revelacion: 66,
};

/** Clave para comparar nombres: minúsculas, sin tildes, sin espacios ni puntos. */
const clave = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[\s.]/g, '');

// Índice de búsqueda por cada lista de libros (se calcula una vez).
const indices = new WeakMap();
function indice(libros) {
  if (!indices.has(libros)) {
    const exactos = new Map(Object.entries(ALIAS));
    for (const l of libros) {
      exactos.set(clave(l.abrev), l.n);
      exactos.set(clave(l.nombre), l.n);
    }
    indices.set(libros, { exactos, nombres: libros.map((l) => [clave(l.nombre), l]) });
  }
  return indices.get(libros);
}

/** Libro escrito por el usuario → Libro, o un mensaje de error. */
function buscarLibro(texto, libros) {
  const { exactos, nombres } = indice(libros);
  const k = clave(texto);
  if (exactos.has(k)) return { libro: libros[exactos.get(k) - 1] };
  const candidatos = nombres.filter(([nombre]) => nombre.startsWith(k)).map(([, l]) => l);
  if (candidatos.length === 1) return { libro: candidatos[0] };
  if (candidatos.length > 1) return { error: '¿Cuál libro? ' + candidatos.slice(0, 4).map((l) => l.nombre).join(', ') };
  return { error: `No reconozco el libro «${texto}».` };
}

/** "16-18, 20" → [16, 17, 18, 20], o un error. */
function leerVersiculos(texto) {
  const lista = [];
  for (const parte of texto.split(/[,;]/)) {
    const m = /^\s*(\d+)\s*(?:[-–]\s*(\d+)\s*)?$/.exec(parte);
    if (!m) return { error: EJEMPLO };
    const a = Number(m[1]);
    const b = m[2] === undefined ? a : Number(m[2]);
    if (a > b) return { error: `El rango ${a}-${b} está al revés.` };
    for (let v = a; v <= Math.min(b, a + 1000); v++) lista.push(v);   // tope: ningún capítulo pasa de 176
  }
  return { versiculos: [...new Set(lista)].sort((x, y) => x - y) };
}

/** Texto → { ok: true, cita } o { ok: false, error }. */
export function leerCita(texto, biblia) {
  const malo = (error) => ({ ok: false, error });
  // Libro (puede empezar por 1, 2 o 3) y, detrás, los números.
  const m = /^\s*([1-3]?\s*\p{L}[\p{L}\s.]*?)\s*(\d[\s\S]*?)?\s*$/u.exec(texto ?? '');
  if (!m || !m[2]) return malo(EJEMPLO);
  const { libro, error } = buscarLibro(m[1].trim(), biblia.libros);
  if (error) return malo(error);

  const unCapitulo = libro.capitulos === 1;
  let capitulo;
  let resto;
  const partes = /^(\d+)\s*(?:[:.]\s*([\s\S]+))?$/.exec(m[2]);
  if (partes && partes[2] !== undefined) [capitulo, resto] = [Number(partes[1]), partes[2]];
  else if (unCapitulo) [capitulo, resto] = [1, m[2]];          // "Jud 3" = versículo 3
  else if (partes) [capitulo, resto] = [Number(partes[1]), ''];  // "Sal 23" = capítulo entero
  else return malo(EJEMPLO);

  if (capitulo < 1 || capitulo > libro.capitulos) {
    return malo(`${libro.nombre} solo tiene ${libro.capitulos} ${libro.capitulos === 1 ? 'capítulo' : 'capítulos'}.`);
  }
  let versiculos = [];
  if (resto) {
    const r = leerVersiculos(resto);
    if (r.error) return malo(r.error);
    versiculos = r.versiculos;
  }

  const textos = biblia.capitulos[`${libro.n}.${capitulo}`];
  const donde = unCapitulo ? libro.nombre : `${libro.nombre} ${capitulo}`;
  const primero = textos.findIndex((t) => t !== null) + 1;
  if (versiculos.length && versiculos.at(-1) > textos.length) return malo(`${donde} solo tiene ${textos.length} versículos.`);
  if (versiculos.length && versiculos[0] < primero) return malo(`${donde} empieza en el versículo ${primero}.`);
  const cita = { libro: libro.n, capitulo, versiculos };
  if (versiculos.length && versiculos.every((v) => textos[v - 1] === null)) {
    return malo(`${nombreCita(cita, biblia.libros)} no tiene texto en esta traducción.`);
  }
  return { ok: true, cita };
}

/** [3,4,5,6] → "3-6"; [3,4] → "3, 4" (dos seguidos van con coma, como en las publicaciones). */
function compactar(versiculos) {
  const grupos = [];
  for (const v of versiculos) {
    const ultimo = grupos.at(-1);
    if (ultimo && v === ultimo.at(-1) + 1) ultimo.push(v);
    else grupos.push([v]);
  }
  return grupos.map((g) => (g.length > 2 ? `${g[0]}-${g.at(-1)}` : g.join(', '))).join(', ');
}

/** Nombre para mostrar: "Juan 3:16-18, 20", "Salmo 23", "Judas 3". */
export function nombreCita(cita, libros) {
  const libro = libros[cita.libro - 1];
  const nombre = cita.libro === 19 ? 'Salmo' : libro.nombre;
  const versos = compactar(cita.versiculos);
  if (libro.capitulos === 1) return versos ? `${nombre} ${versos}` : nombre;
  return versos ? `${nombre} ${cita.capitulo}:${versos}` : `${nombre} ${cita.capitulo}`;
}

/** Versículos con texto de la cita (el capítulo entero si no se pidieron versículos). */
export function versiculosDe(cita, biblia) {
  const textos = biblia.capitulos[`${cita.libro}.${cita.capitulo}`];
  const numeros = cita.versiculos.length ? cita.versiculos : textos.map((_, i) => i + 1);
  return numeros.filter((n) => textos[n - 1] != null).map((n) => ({ n, texto: textos[n - 1] }));
}
