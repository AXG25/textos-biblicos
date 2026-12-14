import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leerCita, nombreCita, versiculosDe } from '../js/citas.js';
import { leerBiblia } from '../js/epub.js';
import { crearEpubFalso } from './ayudas/epub-falso.js';

const biblia = await leerBiblia(crearEpubFalso());
const cita = (t) => {
  const r = leerCita(t, biblia);
  assert.ok(r.ok, `«${t}» debía entenderse, dio: ${r.error}`);
  return r.cita;
};
const error = (t) => {
  const r = leerCita(t, biblia);
  assert.ok(!r.ok, `«${t}» no debía entenderse`);
  return r.error;
};
const nombre = (t) => nombreCita(cita(t), biblia.libros);

test('Juan 3:16 escrito de varias formas', () => {
  for (const t of ['Jn 3:16', 'juan 3.16', 'JUAN 3:16', 'Jn3:16', ' Juan  3 : 16 ']) {
    assert.deepEqual(cita(t), { libro: 43, capitulo: 3, versiculos: [16] }, t);
  }
  assert.equal(nombre('jn 3:16'), 'Juan 3:16');
});

test('libros con número delante y varias listas', () => {
  assert.deepEqual(cita('1 Co 13:4, 7'), { libro: 46, capitulo: 13, versiculos: [4, 7] });
  assert.deepEqual(cita('1co 13:4;7'), { libro: 46, capitulo: 13, versiculos: [4, 7] });
  assert.equal(nombre('1 Co 13:4, 7'), '1 Corintios 13:4, 7');
  assert.equal(nombre('1 Cor. 13:7, 4, 4'), '1 Corintios 13:4, 7');
});

test('rangos', () => {
  assert.deepEqual(cita('Mt 24:3-8').versiculos, [3, 4, 5, 6, 7, 8]);
  assert.equal(nombre('Mt 24:3-8'), 'Mateo 24:3-8');
  assert.equal(nombre('Jn 3:16-18, 20'), 'Juan 3:16-18, 20');
  assert.equal(nombre('Jn 3:16–18'), 'Juan 3:16-18');
  assert.equal(nombre('Ap 21:3, 4'), 'Apocalipsis 21:3, 4');
});

test('Salmos se nombra en singular y el capítulo entero no lleva versículos', () => {
  assert.equal(nombre('Sal 83:18'), 'Salmo 83:18');
  assert.deepEqual(cita('Sal 23'), { libro: 19, capitulo: 23, versiculos: [] });
  assert.equal(nombre('Sal 23'), 'Salmo 23');
  assert.equal(nombre('Salmos 23:1'), 'Salmo 23:1');
});

test('libro de un solo capítulo con un número es el versículo', () => {
  assert.deepEqual(cita('Jud 3'), { libro: 65, capitulo: 1, versiculos: [3] });
  assert.equal(nombre('Jud 3'), 'Judas 3');
  assert.equal(nombre('Judas 1:3'), 'Judas 3');
});

test('abreviaturas y alias comunes', () => {
  assert.equal(cita('Ap 21:3').libro, 66);
  assert.equal(cita('Rev 21:3').libro, 66);
  assert.equal(cita('Gén 1:1').libro, 1);
  assert.equal(cita('gen 1:1').libro, 1);
  assert.equal(cita('Filem 2').libro, 57);
  assert.equal(cita('Fil 1:1').libro, 50);
  assert.equal(cita('1 Juan 1:1').libro, 62);
  assert.equal(cita('Cantares 1:1').libro, 22);
});

test('errores claros', () => {
  assert.equal(error('Jn 22:1'), 'Juan solo tiene 21 capítulos.');
  assert.equal(error('Jn 3:99'), 'Juan 3 solo tiene 36 versículos.');
  assert.equal(error('Jn 8:5'), 'Juan 8 empieza en el versículo 12.');
  assert.equal(error('Mt 17:21'), 'Mateo 17:21 no tiene texto en esta traducción.');
  assert.match(error('Ju 3:1'), /^¿Cuál libro\? Jueces, Juan, Judas$/);
  assert.equal(error('Xyz 1:1'), 'No reconozco el libro «Xyz».');
  assert.equal(error('Mt 24:8-3'), 'El rango 8-3 está al revés.');
  assert.equal(error(''), 'Escribe una cita, por ejemplo: Jn 3:16');
  assert.equal(error('Juan'), 'Escribe una cita, por ejemplo: Jn 3:16');
  assert.equal(error('Jud 2:1'), 'Judas solo tiene 1 capítulo.');
});

test('versiculosDe salta los que no tienen texto', () => {
  assert.deepEqual(versiculosDe(cita('Mt 17:20-22'), biblia).map((v) => v.n), [20, 22]);
  assert.equal(versiculosDe(cita('Jn 3:16'), biblia)[0].texto, 'Texto de prueba Juan 3:16.');
  assert.equal(versiculosDe(cita('Sal 23'), biblia).length, 6);
});

test('un rango enorme se rechaza rápido, sin congelar la ventana', () => {
  const inicio = Date.now();
  const r = leerCita("Jn 3:1-100000000", biblia);
  assert.equal(r.ok, false);
  assert.ok(Date.now() - inicio < 200, 'tardó demasiado');
});
