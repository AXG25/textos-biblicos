// Servidor estático mínimo para las pruebas en navegador (en producción sirve GitHub Pages).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/** Sirve la carpeta `raiz` en 127.0.0.1 (puerto 0 = uno libre). */
export function servir(raiz, puerto = 0) {
  const base = resolve(raiz);
  const servidor = createServer(async (pedido, respuesta) => {
    const noExiste = () => respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No existe');
    let archivo;
    try {
      let ruta = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
      if (ruta.endsWith('/')) ruta += 'index.html';
      archivo = resolve(base, `.${ruta}`);
    } catch { return noExiste(); }
    if (!archivo.startsWith(base + sep)) return noExiste();   // nada fuera de la carpeta
    try {
      const datos = await readFile(archivo);
      respuesta.writeHead(200, {
        'Content-Type': TIPOS[extname(archivo)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      }).end(datos);
    } catch { noExiste(); }
  });
  return new Promise((listo) => servidor.listen(puerto, '127.0.0.1', () => listo({
    url: `http://127.0.0.1:${servidor.address().port}`,
    cerrar: () => new Promise((fin) => { servidor.closeAllConnections(); servidor.close(() => fin()); }),
  })));
}
