// La app se instala como programa del PC y abre sin internet.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { arrancar, RAIZ } from './ayuda.js';
import { crearEpubFalso } from '../ayudas/epub-falso.js';

const BUENO = join(mkdtempSync(join(tmpdir(), 'textos-')), 'nwt_S.epub');
writeFileSync(BUENO, crearEpubFalso());

let entorno;
before(async () => { entorno = await arrancar(); });
after(() => entorno.cerrar());

/** Lo que se publica: las dos páginas, el manifiesto y las carpetas de la app. */
function archivosDeLaApp() {
  const lista = ['index.html', 'pantalla.html', 'manifest.webmanifest'];
  const recorrer = (carpeta) => readdirSync(join(RAIZ, carpeta)).forEach((nombre) => {
    const ruta = `${carpeta}/${nombre}`;
    if (statSync(join(RAIZ, ruta)).isDirectory()) recorrer(ruta);
    else lista.push(ruta);
  });
  ['css', 'js', 'fonts', 'icons'].forEach(recorrer);
  return lista.sort();
}

/** Ancho y alto de un PNG (cabecera IHDR). */
const medidas = (png) => `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;

test('el manifiesto es válido', async () => {
  const p = await entorno.contexto.newPage();
  await p.goto(`${entorno.url}/`);
  const href = await p.getAttribute('link[rel="manifest"]', 'href');
  const base = new URL(href, `${entorno.url}/`);
  const m = await (await p.request.get(base.href)).json();
  assert.equal(m.name, 'Textos bíblicos');
  assert.equal(m.short_name, 'Textos');
  assert.equal(m.lang, 'es');
  assert.equal(m.start_url, './');
  assert.equal(m.display, 'standalone');
  assert.equal(m.launch_handler.client_mode, 'focus-existing');   // un solo control: otra ventana no apaga la TV
  assert.equal(m.theme_color, '#121314');
  assert.equal(m.background_color, '#F6F7F4');
  assert.deepEqual(m.icons.map((i) => `${i.sizes} ${i.purpose ?? 'any'}`).sort(),
    ['192x192 any', '512x512 any', '512x512 maskable']);
  for (const icono of m.icons) {
    const r = await p.request.get(new URL(icono.src, base).href);
    assert.equal(r.status(), 200, icono.src);
    assert.equal(r.headers()['content-type'], 'image/png');
    assert.equal(medidas(await r.body()), icono.sizes, icono.src);
  }
  await p.close();
});

test('la lista de precarga coincide con los archivos de la app', () => {
  const sw = readFileSync(join(RAIZ, 'sw.js'), 'utf8');
  const bloque = sw.match(/const ARCHIVOS = \[([\s\S]*?)\];/)[1];
  const precarga = [...bloque.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean).sort();
  assert.ok(bloque.includes("'./'"), 'falta la página de inicio ./');
  assert.deepEqual(precarga, archivosDeLaApp());
});

test('funciona sin internet', async () => {
  const p = await entorno.contexto.newPage();
  await p.goto(`${entorno.url}/`);
  await p.setInputFiles('#archivo-biblia', BUENO);
  await p.waitForSelector('#hoja:not([hidden])');
  await p.waitForFunction(() => navigator.serviceWorker.getRegistration()
    .then((r) => r?.active?.state === 'activated'));
  await entorno.apagarServidor();
  for (const ruta of ['/', '/index.html']) {
    await p.goto(`${entorno.url}${ruta}`);
    await p.waitForSelector('#hoja:not([hidden])');   // y la Biblia importada sigue ahí
  }
  const salon = await entorno.contexto.newPage();
  await salon.goto(`${entorno.url}/pantalla.html`);
  await p.waitForSelector('#tv:not([data-estado="cerrada"])');
  const conLetra = await salon.evaluate(async () => {
    await document.fonts.load('1em Literata');
    return document.fonts.check('1em Literata');
  });
  assert.ok(conLetra, 'sin internet, la letra de la TV no cargó');
});
