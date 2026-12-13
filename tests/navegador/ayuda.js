// Arranca el servidor de pruebas y un Chromium de Playwright (ya instalado en la máquina).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../ayudas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

export async function arrancar() {
  const servidor = await servir(RAIZ);
  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ viewport: { width: 1920, height: 1080 } });
  contexto.setDefaultTimeout(5000);
  return {
    url: servidor.url,
    contexto,
    /** Página del mismo origen que escucha el canal, como lo haría la ventana de control. */
    async oyente() {
      const p = await contexto.newPage();
      await p.goto(`${servidor.url}/tests/ayudas/vacia.html`);
      await p.evaluate(() => {
        window.canal = new BroadcastChannel('textos-biblicos');
        window.recibidos = [];
        window.canal.onmessage = (e) => window.recibidos.push(e.data);
      });
      return p;
    },
    /** Apaga solo el servidor, como si el PC se quedara sin internet. */
    apagarServidor: () => servidor.cerrar(),
    async cerrar() { await navegador.close(); await servidor.cerrar(); },
  };
}
