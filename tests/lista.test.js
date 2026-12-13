import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agregar, mover, quitar, duplicar } from '../js/lista.js';

const vacia = { id: 'l1', nombre: 'Prueba', creada: 1, textos: [] };
const jn = { libro: 43, capitulo: 3, versiculos: [16] };
const mt = { libro: 40, capitulo: 24, versiculos: [14] };
const citas = (l) => l.textos.map((t) => t.cita.libro);

test('agregar pone el texto al final, con id propio, sin tocar la lista original', () => {
  const l = agregar(agregar(vacia, jn), mt, { enVivo: true });
  assert.deepEqual(citas(l), [43, 40]);
  assert.equal(vacia.textos.length, 0);
  assert.notEqual(l.textos[0].id, l.textos[1].id);
  assert.equal(l.textos[0].enVivo, undefined);
  assert.equal(l.textos[1].enVivo, true);
});

test('mover sube y baja sin salirse de la lista', () => {
  const l = agregar(agregar(agregar(vacia, jn), mt), { libro: 1, capitulo: 1, versiculos: [] });
  const [a, b, c] = l.textos.map((t) => t.id);
  assert.deepEqual(mover(l, c, -1).textos.map((t) => t.id), [a, c, b]);
  assert.deepEqual(mover(l, a, -1).textos.map((t) => t.id), [a, b, c]);
  assert.deepEqual(mover(l, a, 5).textos.map((t) => t.id), [b, c, a]);
});

test('quitar y duplicar', () => {
  const l = agregar(agregar(vacia, jn), mt);
  const [a, b] = l.textos.map((t) => t.id);
  assert.deepEqual(quitar(l, a).textos.map((t) => t.id), [b]);
  const d = duplicar({ ...l, textos: l.textos.map((t) => ({ ...t, mostrado: true })) }, a);
  assert.deepEqual(citas(d), [43, 43, 40]);
  assert.notEqual(d.textos[1].id, a);
  assert.equal(d.textos[1].mostrado, undefined, 'la copia empieza sin mostrar');
});
