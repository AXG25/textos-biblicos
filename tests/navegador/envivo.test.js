// Pasar textos en vivo: la ventana de control y la del salón en dos páginas del mismo navegador.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { arrancar } from './ayuda.js';
import { crearEpubFalso } from '../ayudas/epub-falso.js';

const BUENO = join(mkdtempSync(join(tmpdir(), 'textos-')), 'nwt_S.epub');
writeFileSync(BUENO, crearEpubFalso());

let entorno;
let control;
let salon;
before(async () => {
  entorno = await arrancar();
  control = await entorno.contexto.newPage();
  await control.setViewportSize({ width: 1440, height: 900 });
  await control.goto(`${entorno.url}/`);
  await control.setInputFiles('#archivo-biblia', BUENO);
  await control.waitForSelector('#hoja:not([hidden])');
  for (const cita of ['Jn 3:16', 'Mt 24:3-8', 'Sal 119', 'Ap 21:3, 4']) {
    await control.fill('#campo-cita', cita);
    await control.press('#campo-cita', 'Enter');
  }
  await control.waitForFunction(() => document.querySelectorAll('#textos .fila').length === 4);
  salon = await abrirSalon();
});
after(() => entorno.cerrar());

async function abrirSalon() {
  const p = await entorno.contexto.newPage();
  await p.goto(`${entorno.url}/pantalla.html`);
  await control.waitForSelector('#tv:not([data-estado="cerrada"])');
  return p;
}

const citaEnSalon = () => salon.textContent('.cita');
const esperarCita = (patron, pagina = salon) => pagina.waitForFunction(
  (p) => new RegExp(p).test(document.querySelector('.cita')?.textContent ?? ''), patron.source);
/** Pulsa una tecla en la ventana de control, fuera de los campos de texto. */
async function tecla(t) {
  await control.bringToFront();
  await control.locator('#textos .fila').first().focus();
  await control.keyboard.press(t);
}

test('abrir y mostrar el primer texto', async () => {
  await control.click('#textos .fila >> nth=0');
  await esperarCita(/^Juan 3:16$/);
  const [deSalon, deEspejo] = await Promise.all([
    salon.evaluate(() => document.querySelector('.diapo').outerHTML),
    control.evaluate(() => document.querySelector('#espejo .diapo').outerHTML),
  ]);
  assert.equal(deEspejo, deSalon);
  assert.equal(await control.getAttribute('#tv', 'data-estado'), 'en-pantalla');
  assert.equal(await control.getAttribute('#textos .fila >> nth=0', 'data-estado'), 'en-pantalla');
  assert.equal(await control.getAttribute('#textos .fila >> nth=1', 'data-estado'), 'en-espera');
  assert.match(await control.textContent('#en-espera'), /Mateo 24:3-8/);
});

test('→ pasa al siguiente y ← vuelve', async () => {
  await tecla('ArrowRight');
  await esperarCita(/^Mateo 24:3-8$/);
  await tecla('ArrowLeft');
  await esperarCita(/^Juan 3:16$/);
  // Las mismas teclas desde la ventana del salón.
  await salon.bringToFront();
  await salon.keyboard.press('ArrowRight');
  await esperarCita(/^Mateo 24:3-8$/);
  await salon.keyboard.press('PageUp');
  await esperarCita(/^Juan 3:16$/);
  const marcas = await control.$$eval('#textos .fila', (f) => f.map((x) => x.dataset.estado));
  assert.deepEqual(marcas, ['en-pantalla', 'en-espera', '', '']);
  assert.equal(await control.textContent('#textos .fila >> nth=1 >> .estado'), 'En espera');
});

test('Sal 119 se pagina: muchas pantallas, nada desbordado', async () => {
  await control.click('#textos .fila >> nth=2');
  await esperarCita(/^Salmo 119 · 1\/\d+$/);
  const total = Number((await citaEnSalon()).match(/\/(\d+)$/)[1]);
  assert.ok(total >= 4, `solo ${total} pantallas`);
  assert.match(await control.textContent('#textos .fila >> nth=2 >> .estado'), new RegExp(`1/${total}`));
  for (let i = 1; i <= total; i++) {
    if (i > 1) {
      await tecla('ArrowRight');
      await esperarCita(new RegExp(`· ${i}/${total}$`));
    }
    const cabe = await salon.evaluate(() => {
      const d = document.querySelector('.diapo');
      return d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth;
    });
    assert.ok(cabe, `la pantalla ${i}/${total} se desborda`);
    // Margen: la TV puede medir distinto que el control (otra escala de Windows).
    const cabeApretada = await salon.evaluate(() => {
      const caja = document.createElement('div');
      caja.className = 'lienzo';
      Object.assign(caja.style, { position: 'fixed', left: '-30000px', width: '1920px', height: `${1080 * 0.95}px` });
      caja.innerHTML = document.querySelector('.diapo').outerHTML;
      document.body.append(caja);
      const d = caja.firstChild;
      const r = d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth;
      caja.remove();
      return r;
    });
    assert.ok(cabeApretada, `la pantalla ${i}/${total} no deja margen`);
  }
  // Tras la última página llega el texto siguiente.
  await tecla('ArrowRight');
  await esperarCita(/^Apocalipsis 21:3, 4$/);
  assert.match(await control.textContent('#textos .fila >> nth=2 >> .estado'), new RegExp(`${total} pantallas|Mostrado`));
});

test('B pone negro y vuelve', async () => {
  await tecla('ArrowLeft');   // última pantalla de Sal 119; en espera queda Apocalipsis
  await esperarCita(/^Salmo 119 · (\d+)\/\1$/);
  await tecla('b');
  await salon.waitForFunction(() => !document.querySelector('.diapo'));
  assert.equal(await control.getAttribute('#negro', 'aria-pressed'), 'true');
  assert.equal(await control.$('#espejo .diapo'), null);
  // Se ve de un vistazo que la TV está en negro y qué saldrá con →.
  assert.equal(await control.isVisible('#marca-en-pantalla'), true);
  assert.equal(await control.textContent('#marca-en-pantalla'), 'En negro');
  const marcas = await control.$$eval('#textos .fila', (f) => f.map((x) => x.dataset.estado));
  assert.deepEqual(marcas, ['mostrado', 'mostrado', 'mostrado', 'en-espera']);
  await tecla('b');
  await esperarCita(/^Salmo 119 · (\d+)\/\1$/);
  assert.equal(await control.getAttribute('#negro', 'aria-pressed'), 'false');
  assert.equal(await control.textContent('#marca-en-pantalla'), 'En pantalla');
  await tecla('ArrowRight');
  await esperarCita(/^Apocalipsis 21:3, 4$/);
});

test('con el foco en el campo, → no pasa de texto', async () => {
  await control.bringToFront();
  await control.fill('#campo-cita', 'Jn');
  await control.focus('#campo-cita');
  await control.keyboard.press('ArrowLeft');
  await control.keyboard.press('b');
  await control.waitForTimeout(150);
  assert.equal(await citaEnSalon(), 'Apocalipsis 21:3, 4');
  await control.fill('#campo-cita', '');
});

test('con el campo vacío, el mando de presentador sigue funcionando', async () => {
  await control.bringToFront();
  await control.fill('#campo-cita', '');
  await control.focus('#campo-cita');
  await control.keyboard.press('ArrowLeft');
  await esperarCita(/^Salmo 119 · (\d+)\/\1$/);
  await control.keyboard.press('PageDown');          // Av Pág vale aunque se esté escribiendo
  await esperarCita(/^Apocalipsis 21:3, 4$/);
  await control.fill('#campo-cita', 'Jn');
  await control.keyboard.press('PageUp');
  await esperarCita(/^Salmo 119 · (\d+)\/\1$/);
  await control.keyboard.press('PageDown');
  await esperarCita(/^Apocalipsis 21:3, 4$/);
  await control.fill('#campo-cita', '');
});

test('Ctrl+Enter agrega en vivo y lo muestra ya', async () => {
  await control.fill('#campo-cita', 'Mt 5:3');
  await control.press('#campo-cita', 'Control+Enter');
  await esperarCita(/^Mateo 5:3$/);
  const ultima = control.locator('#textos .fila').last();
  assert.equal(await ultima.getAttribute('data-estado'), 'en-pantalla');
  assert.match(await ultima.textContent(), /Nuevo/);
});

test('si se cierra la ventana del salón avisa, y al reabrir muestra lo mismo', async () => {
  await salon.close();
  await control.waitForSelector('#tv[data-estado="cerrada"]');
  assert.match(await control.textContent('#tv-cerrada'), /La pantalla del salón no está abierta/);
  // Pulsar → con la TV cerrada no se salta textos: no avanza ni los marca "Mostrado".
  const antes = await control.$$eval('#textos .fila', (f) => f.map((x) => x.dataset.estado));
  await tecla('ArrowLeft');
  await tecla('ArrowLeft');
  await control.waitForTimeout(150);
  assert.deepEqual(await control.$$eval('#textos .fila', (f) => f.map((x) => x.dataset.estado)), antes);
  assert.match(await control.textContent('#espejo .cita'), /^Mateo 5:3$/);
  // La ventana nueva (960×540) se abre en un PC cuya pantalla es de 1920×1080.
  await entorno.contexto.addInitScript(() => {
    Object.defineProperty(screen, 'width', { get: () => 1920 });
    Object.defineProperty(screen, 'height', { get: () => 1080 });
  });
  const [ventana] = await Promise.all([control.waitForEvent('popup'), control.click('#abrir-pantalla')]);
  salon = ventana;
  await esperarCita(/^Mateo 5:3$/);   // vuelve lo mismo que estaba
  await control.waitForSelector('#tv[data-estado="en-pantalla"]');
  // Como no ocupa toda la pantalla, el control dice cómo ponerla a pantalla completa,
  // y pagina con el tamaño de esa ventana.
  assert.match(await control.textContent('#conexion-texto'), /960×540/);
  assert.equal(await control.isVisible('#tv-ayuda'), true);
  assert.match(await control.textContent('#tv-ayuda'), /F11|clic/);
  await esperarCita(/^Mateo 5:3$/);
  assert.equal(await salon.evaluate(() => getComputedStyle(document.querySelector('.diapo')).getPropertyValue('--px')), '46px');
});

test('al cambiar de lista, lo siguiente sale de la lista abierta', async () => {
  await control.click('#nueva-lista');
  await control.waitForFunction(() => document.querySelectorAll('#textos .fila').length === 0);
  assert.match(await control.textContent('#en-espera'), /Agrega textos a la lista/);
  assert.equal(await control.isDisabled('#siguiente'), true);
  await control.fill('#campo-cita', 'Jn 8:12');
  await control.press('#campo-cita', 'Enter');
  await control.waitForFunction(() => /Juan 8:12/.test(document.getElementById('en-espera').textContent));
  await tecla('ArrowRight');
  await esperarCita(/^Juan 8:12$/);
});
