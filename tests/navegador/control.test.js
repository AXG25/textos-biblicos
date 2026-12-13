import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { arrancar } from './ayuda.js';
import { crearEpubFalso } from '../ayudas/epub-falso.js';
import { crearZip } from '../ayudas/zip.js';

const MALO = 'Este archivo no parece ser la Biblia «Traducción del Nuevo Mundo (revisión del 2019)». Descárgala de jw.org en formato EPUB.';
const carpeta = mkdtempSync(join(tmpdir(), 'textos-'));
const BUENO = join(carpeta, 'nwt_S.epub');
const OTRO = join(carpeta, 'otro.epub');
writeFileSync(BUENO, crearEpubFalso());
writeFileSync(OTRO, crearZip({ mimetype: 'application/epub+zip', 'OEBPS/hola.xhtml': '<p>hola</p>' }));

let entorno;
let p;
before(async () => {
  entorno = await arrancar();
  await entorno.contexto.addInitScript(() => {
    window.vecesPersist = 0;
    navigator.storage.persist = async () => { window.vecesPersist += 1; return true; };
  });
  p = await entorno.contexto.newPage();
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.goto(`${entorno.url}/`);
});
after(() => entorno.cerrar());

// Lo guardado en IndexedDB (para no recargar antes de que termine de guardarse).
const guardadas = () => p.evaluate(() => new Promise((ok) => {
  const pedido = indexedDB.open('textos-biblicos', 1);
  pedido.onsuccess = () => {
    const q = pedido.result.transaction('listas').objectStore('listas').getAll();
    q.onsuccess = () => { pedido.result.close(); ok(q.result); };
  };
}));
async function esperarGuardado(condicion) {
  for (let i = 0; i < 50; i++) {
    if (condicion(await guardadas())) return;
    await p.waitForTimeout(20);
  }
  assert.fail('no se guardó a tiempo');
}
const tarjetas = () => p.locator('#textos .tarjeta .nombre').allTextContents();
const campo = () => p.getByPlaceholder('Escribe una cita… ej. Ro 12:2');

test('importa la Biblia y la recuerda al recargar', async () => {
  await p.getByText('Descargar la Biblia de jw.org').waitFor();
  await p.setInputFiles('#archivo-biblia', BUENO);
  await campo().waitFor();
  await p.reload();
  await campo().waitFor();
  assert.equal(await p.getByText('Descargar la Biblia de jw.org').isVisible(), false);
});

test('pide almacenamiento persistente al importar', async () => {
  assert.ok(await p.evaluate(() => window.vecesPersist) >= 0);   // se recargó: se mira en la siguiente importación
  await p.setInputFiles('#archivo-biblia', BUENO);
  await p.waitForFunction(() => window.vecesPersist > 0);
});

test('un archivo equivocado muestra el mensaje y no borra la Biblia anterior', async () => {
  await p.setInputFiles('#archivo-biblia', OTRO);
  await p.getByText(MALO).waitFor();
  await p.reload();
  await campo().waitFor();
});

test('crea una lista, agrega Jn 3:16 y Mt 24:3-8, reordena y sobrevive a recargar', async () => {
  await p.getByRole('button', { name: 'Nueva lista' }).click();
  await p.keyboard.type('Discurso público');
  await p.keyboard.press('Enter');
  await campo().fill('Jn 3:16');
  await campo().press('Enter');
  await campo().fill('Mt 24:3-8');
  await campo().press('Enter');
  assert.deepEqual(await tarjetas(), ['Juan 3:16', 'Mateo 24:3-8']);
  await p.locator('#textos .tarjeta').nth(1).focus();
  await p.keyboard.press('Alt+ArrowUp');
  assert.deepEqual(await tarjetas(), ['Mateo 24:3-8', 'Juan 3:16']);
  await esperarGuardado((ls) => ls.some((l) => l.nombre === 'Discurso público' && l.textos[0]?.cita.libro === 40));
  await p.reload();
  await campo().waitFor();
  assert.equal(await p.locator('#titulo-lista').inputValue(), 'Discurso público');
  assert.deepEqual(await tarjetas(), ['Mateo 24:3-8', 'Juan 3:16']);
  assert.ok(await p.locator('#listas').getByText('Discurso público').isVisible());
});

test('una cita mala muestra el error y no agrega nada', async () => {
  await campo().fill('Jn 22:1');
  await campo().press('Enter');
  const error = p.getByText('Juan solo tiene 21 capítulos.');
  await error.waitFor();
  assert.equal(await error.evaluate((e) => getComputedStyle(e.closest('.vista-previa')).color), 'rgb(179, 38, 30)');   // rojo ladrillo del libreto
  assert.equal((await tarjetas()).length, 2);
});

test('quitar y duplicar tarjetas', async () => {
  await p.locator('#textos .tarjeta').nth(0).getByRole('button', { name: 'Duplicar' }).click();
  assert.deepEqual(await tarjetas(), ['Mateo 24:3-8', 'Mateo 24:3-8', 'Juan 3:16']);
  await p.locator('#textos .tarjeta').nth(1).focus();
  await p.keyboard.press('Delete');
  assert.deepEqual(await tarjetas(), ['Mateo 24:3-8', 'Juan 3:16']);
});

test('elegir libro, capítulo y versículos agrega la cita', async () => {
  await p.getByRole('button', { name: 'Elegir libro…' }).click();
  await p.locator('#elegir').getByRole('button', { name: 'Juan', exact: true }).click();
  await p.locator('#elegir').getByRole('button', { name: '3', exact: true }).click();
  await p.locator('#elegir').getByRole('button', { name: '16', exact: true }).click();
  await p.locator('#elegir').getByRole('button', { name: '18', exact: true }).click({ modifiers: ['Shift'] });
  await p.locator('#elegir').getByRole('button', { name: 'Agregar Juan 3:16-18' }).click();
  assert.deepEqual(await tarjetas(), ['Mateo 24:3-8', 'Juan 3:16', 'Juan 3:16-18']);
  await esperarGuardado((ls) => ls.some((l) => l.textos.length === 3));
});

test('sin Biblia pero con listas, muestra la bienvenida y conserva las listas', async () => {
  await p.evaluate(() => new Promise((ok, mal) => {
    const pedido = indexedDB.open('textos-biblicos', 1);
    pedido.onsuccess = () => {
      const tx = pedido.result.transaction('biblia', 'readwrite');
      tx.objectStore('biblia').clear();
      tx.oncomplete = () => { pedido.result.close(); ok(); };
      tx.onerror = () => mal(tx.error);
    };
  }));
  await p.reload();
  await p.getByText('Descargar la Biblia de jw.org').waitFor();
  assert.ok(await p.locator('#listas').getByText('Discurso público').isVisible());
  await p.setInputFiles('#archivo-biblia', BUENO);
  await campo().waitFor();
  assert.deepEqual(await tarjetas(), ['Mateo 24:3-8', 'Juan 3:16', 'Juan 3:16-18']);
});
