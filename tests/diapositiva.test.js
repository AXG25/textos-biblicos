import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginar, tamanos } from '../js/diapositiva.js';

// Medida falsa: cabe si (caracteres + 3 por versículo) × px ≤ capacidad.
const cabeFalso = (capacidad) => (pagina, px) =>
  pagina.reduce((s, v) => s + v.texto.length + 3, 0) * px <= capacidad;
const TAM = { maxPx: 92, minPx: 49 };
const unir = (vs) => vs.map((v) => v.texto).join(' ');
const versos = (cuantos, largo) =>
  Array.from({ length: cuantos }, (_, i) => ({ n: i + 1, texto: `v${i + 1} `.padEnd(largo, 'x') }));

test('un texto corto sale en una página al tamaño máximo', () => {
  const r = paginar([{ n: 16, texto: 'Texto corto.' }], cabeFalso(100000), TAM);
  assert.equal(r.px, 92);
  assert.equal(r.paginas.length, 1);
});

test('un texto mediano baja de tamaño pero queda en una página', () => {
  const r = paginar([{ n: 1, texto: 'x'.repeat(97) }], cabeFalso(7000), TAM);   // 100 × 70 = 7000
  assert.equal(r.paginas.length, 1);
  assert.equal(r.px, 70);
});

test('un pasaje largo se parte en varias páginas al mismo px y no pierde texto', () => {
  const vs = versos(30, 50);
  const cabe = cabeFalso(13000);                                    // a 49 px caben 5 versículos
  const r = paginar(vs, cabe, TAM);
  assert.ok(r.paginas.length > 1);
  assert.equal(unir(r.paginas.flat()), unir(vs));
  assert.ok(r.px >= 49 && r.px <= 92);
  for (const p of r.paginas) assert.ok(cabe(p, r.px), 'cada página cabe al px elegido');
  assert.ok(!r.paginas.every((p) => cabe(p, r.px + 1)), 'px es el mayor que cabe en todas');
});

test('un versículo enorme se parte por frases y los trozos siguientes llevan sigue', () => {
  const texto = Array.from({ length: 40 }, (_, i) => `Frase de prueba número ${i + 1}.`).join(' ');
  const cabe = cabeFalso(100 * 49);                                 // unas 3 frases por página
  const r = paginar([{ n: 7, texto }, { n: 8, texto: 'Corto.' }], cabe, TAM);
  const trozos = r.paginas.flat();
  assert.ok(r.paginas.length > 3);
  assert.equal(trozos[0].n, 7);
  assert.equal(trozos[0].sigue, undefined);
  assert.ok(trozos.filter((t) => t.n === 7).slice(1).every((t) => t.sigue === true));
  assert.ok(trozos.filter((t) => t.n === 7).every((t) => /\.$/.test(t.texto)), 'se corta al final de frase');
  assert.equal(unir(trozos), `${texto} Corto.`);
  for (const p of r.paginas) assert.ok(cabe(p, r.px));
});

test('una frase sin puntos que no cabe se parte por palabras', () => {
  const texto = Array.from({ length: 60 }, (_, i) => `palabra${i}`).join(' ');
  const cabe = cabeFalso(120 * 49);
  const r = paginar([{ n: 1, texto }], cabe, TAM);
  assert.ok(r.paginas.length > 1);
  assert.equal(unir(r.paginas.flat()), texto);
  for (const p of r.paginas) assert.ok(cabe(p, r.px));
});

test('176 versículos (como Sal 119) dan muchas páginas y ninguna vacía', () => {
  const vs = versos(176, 150);
  const r = paginar(vs, cabeFalso(450 * 49), TAM);
  assert.ok(r.paginas.length >= 40);
  assert.ok(r.paginas.every((p) => p.length > 0));
  assert.equal(unir(r.paginas.flat()), unir(vs));
});

test('tamaños de letra según el alto de la pantalla', () => {
  assert.deepEqual(tamanos(1080), { maxPx: 92, minPx: 49 });
  assert.deepEqual(tamanos(720), { maxPx: 61, minPx: 32 });
});
