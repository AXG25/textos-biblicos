import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { arrancar } from './ayuda.js';

let entorno;
let salon;
let control;
before(async () => {
  entorno = await arrancar();
  control = await entorno.oyente();
  salon = await entorno.contexto.newPage();
  await salon.goto(`${entorno.url}/pantalla.html`);
});
after(() => entorno.cerrar());

const enviar = (mensaje) => control.evaluate((m) => window.canal.postMessage(m), mensaje);
const esperarMensaje = (tipo) => control.waitForFunction((t) => window.recibidos.find((m) => m.tipo === t), tipo)
  .then((h) => h.jsonValue());

test('saluda con su tamaño', async () => {
  await control.evaluate(() => { window.recibidos = []; });
  await enviar({ tipo: 'hola?' });
  const { ancho, alto, inicio } = await esperarMensaje('hola');
  assert.deepEqual({ ancho, alto, inicio }, { ancho: 1920, alto: 1080, inicio: false });
});

test('pinta lo que manda el control', async () => {
  await enviar({ tipo: 'mostrar', cita: 'Salmo 83:18', pagina: [{ n: 18, texto: 'Texto de prueba Sal. 83:18.' }], px: 92, total: null });
  await salon.waitForSelector('.texto');
  assert.match(await salon.textContent('.texto'), /Texto de prueba Sal\. 83:18\./);
  assert.equal(await salon.textContent('.cita'), 'Salmo 83:18');
  const r = await salon.evaluate(() => ({
    fondo: getComputedStyle(document.body).backgroundColor,
    cabe: document.documentElement.scrollHeight <= innerHeight && document.querySelector('.diapo').scrollHeight <= innerHeight,
  }));
  assert.equal(r.fondo, 'rgb(0, 0, 0)');
  assert.ok(r.cabe);
});

test('negro deja la pantalla vacía', async () => {
  await enviar({ tipo: 'negro' });
  await salon.waitForFunction(() => !document.querySelector('.diapo'));
  assert.equal((await salon.textContent('#lienzo')).trim(), '');
});

test('reenvía las teclas', async () => {
  await control.evaluate(() => { window.recibidos = []; });
  await salon.bringToFront();
  await salon.keyboard.press('ArrowRight');
  assert.deepEqual(await esperarMensaje('tecla'), { tipo: 'tecla', tecla: 'siguiente' });
  await control.evaluate(() => { window.recibidos = []; });
  await salon.keyboard.press('b');
  assert.deepEqual(await esperarMensaje('tecla'), { tipo: 'tecla', tecla: 'negro' });
});

test('en negro no queda ningún texto visible, ni la ayuda', async () => {
  await enviar({ tipo: 'negro' });
  await salon.waitForFunction(() => document.body.classList.contains('conectada'));
  assert.equal(await salon.evaluate(() => getComputedStyle(document.querySelector('.aviso')).display), 'none');
});
