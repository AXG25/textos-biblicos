// Revisa un EPUB real con el mismo lector de la app e imprime solo cifras (nunca texto bíblico).
// Uso: node herramientas/revisar-epub.mjs ruta/al/nwt_S.epub
import { readFileSync } from 'node:fs';
import { leerBiblia } from '../js/epub.js';

const inicio = Date.now();
const { libros, capitulos } = await leerBiblia(new Uint8Array(readFileSync(process.argv[2])));
const versos = Object.values(capitulos).flat();
const conTexto = versos.filter((v) => v !== null);
const nulos = Object.entries(capitulos).flatMap(([k, vs]) => vs.map((v, i) => (v === null ? `${k}:${i + 1}` : null)).filter(Boolean));
console.log(`${libros.length} libros · ${Object.keys(capitulos).length} capítulos · ${conTexto.length} versículos con texto`);
console.log(`Versículos vacíos o inexistentes (${nulos.length}): ${nulos.join(' ')}`);
console.log(`Versículo más largo: ${Math.max(...conTexto.map((t) => t.length))} caracteres · con saltos de línea: ${conTexto.filter((t) => t.includes('\n')).length}`);
console.log(`Restos sospechosos (<, >, &, *): ${conTexto.filter((t) => /[<>&*]/.test(t)).length} · ${Date.now() - inicio} ms`);
console.log('Libros sin nombre o abreviatura:', libros.filter((l) => !l.nombre || !l.abrev).length);
