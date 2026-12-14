import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerBiblia, MENSAJE_ARCHIVO_MALO } from '../js/epub.js';
import { crearEpubFalso } from './ayudas/epub-falso.js';
import { crearZip } from './ayudas/zip.js';

const biblia = await leerBiblia(crearEpubFalso());

test('lee 66 libros con nombre y abreviatura', () => {
  assert.equal(biblia.libros.length, 66);
  assert.deepEqual(biblia.libros[42], { n: 43, nombre: 'Juan', abrev: 'Juan', capitulos: 21 });
  assert.equal(biblia.libros[45].abrev, '1 Cor.');
  assert.deepEqual(biblia.libros[64], { n: 65, nombre: 'Judas', abrev: 'Jud.', capitulos: 1 });
  assert.equal(biblia.libros[18].capitulos, 150);
});

test('extrae el versículo limpio', () => {
  assert.equal(biblia.capitulos['43.3'][15], 'Texto de prueba Juan 3:16.');
  assert.equal(biblia.capitulos['43.3'][0], 'Texto de prueba Juan 3:1.');
  assert.equal(biblia.capitulos['43.3'].length, 36);
});

test('un versículo repartido en dos párrafos de prosa se une con un espacio y sin la nota', () => {
  assert.equal(biblia.capitulos['1.1'][1], 'Primera parte. Segunda parte.');
});

test('los Salmos guardan versos y no el encabezado', () => {
  const sal3 = biblia.capitulos['19.3'];
  assert.equal(sal3[0], 'Primer verso de prueba,\nsegundo verso de prueba.');
  assert.equal(sal3[1], 'Otro verso,\ny su continuación.');
  assert.ok(!sal3.join(' ').includes('LIBRO PRIMERO'));
  assert.ok(!sal3.join(' ').includes('Encabezado'));
});

test('Juan 8 empieza en el 12', () => {
  const jn8 = biblia.capitulos['43.8'];
  assert.equal(jn8[0], null);
  assert.equal(jn8[10], null);
  assert.equal(jn8[11], 'Texto de prueba Juan 8:12.');
  assert.equal(jn8.length, 20);
});

test('Mateo 17:21 vacío es null', () => {
  assert.equal(biblia.capitulos['40.17'][20], null);
  assert.equal(biblia.capitulos['40.17'][21], 'Texto de prueba Mat. 17:22.');
});

test('espacios duros a espacio normal salvo entre dígitos', () => {
  assert.equal(biblia.capitulos['1.1'][0], 'Hay 1 000 cosas de prueba.');
});

test('rechaza un EPUB que no es la Biblia', async () => {
  await assert.rejects(leerBiblia(crearEpubFalso({ sinLibro: 66 })), { message: MENSAJE_ARCHIVO_MALO });
  await assert.rejects(leerBiblia(crearZip({ 'mimetype': 'application/epub+zip', 'OEBPS/x.xhtml': '<p>otro libro</p>' })), { message: MENSAJE_ARCHIVO_MALO });
  await assert.rejects(leerBiblia(new TextEncoder().encode('%PDF-1.7')), { message: MENSAJE_ARCHIVO_MALO });
  assert.equal(MENSAJE_ARCHIVO_MALO, 'Este archivo no parece ser la Biblia «Traducción del Nuevo Mundo (revisión del 2019)». Descárgala de jw.org en formato EPUB.');
});

test('rechaza la Biblia de jw.org en otro idioma', async () => {
  await assert.rejects(leerBiblia(crearEpubFalso({ ingles: true })), { message: MENSAJE_ARCHIVO_MALO });
});

test('avisa el avance mientras lee', async () => {
  const avances = [];
  await leerBiblia(crearEpubFalso(), (f) => avances.push(f));
  assert.ok(avances.length > 10);
  assert.equal(avances.at(-1), 1);
  assert.ok(avances.every((f, i) => i === 0 || f >= avances[i - 1]));
});
