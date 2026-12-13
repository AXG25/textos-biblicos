// Genera icons/*.png a partir de herramientas/icono.html con el Chromium de Playwright
// (instalado en la máquina, no es dependencia de la app). Uso: node herramientas/hacer-iconos.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../tests/ayudas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = fileURLToPath(new URL('../', import.meta.url));
const servidor = await servir(raiz);
const navegador = await chromium.launch();
const pagina = await navegador.newPage({ deviceScaleFactor: 1 });
for (const [archivo, t, m] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['maskable-512.png', 512, 1]]) {
  await pagina.goto(`${servidor.url}/herramientas/icono.html?t=${t}&m=${m}`);
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.locator('.icono').screenshot({ path: `${raiz}icons/${archivo}`, omitBackground: true });
  console.log(`icons/${archivo}`);
}
await navegador.close();
await servidor.cerrar();
