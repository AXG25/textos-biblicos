// Lector mínimo de ZIP (un EPUB es un ZIP). Lee el directorio central y
// descomprime con DecompressionStream, que traen Chrome, Edge y Node 22.

const utf8 = new TextDecoder();

/** Abre un ZIP en memoria. Lanza un error si los bytes no son un ZIP. */
export function abrirZip(bytes) {
  const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // El registro final (EOCD) está en los últimos 22 bytes + comentario opcional.
  let fin = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 0xffff); i--) {
    if (vista.getUint32(i, true) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error('No es un archivo ZIP.');

  const total = vista.getUint16(fin + 10, true);
  let p = vista.getUint32(fin + 16, true);
  const entradas = new Map();
  for (let i = 0; i < total; i++) {
    if (vista.getUint32(p, true) !== 0x02014b50) throw new Error('No es un archivo ZIP.');
    const metodo = vista.getUint16(p + 10, true);
    const comprimido = vista.getUint32(p + 20, true);
    const largoNombre = vista.getUint16(p + 28, true);
    const largoExtra = vista.getUint16(p + 30, true);
    const largoComentario = vista.getUint16(p + 32, true);
    const local = vista.getUint32(p + 42, true);
    const nombre = utf8.decode(bytes.subarray(p + 46, p + 46 + largoNombre));
    entradas.set(nombre, { metodo, comprimido, local });
    p += 46 + largoNombre + largoExtra + largoComentario;
  }

  async function texto(nombre) {
    const e = entradas.get(nombre);
    if (!e) throw new Error('No existe ' + nombre);
    // La cabecera local puede tener un "extra" distinto al del directorio central.
    const inicio = e.local + 30 + vista.getUint16(e.local + 26, true) + vista.getUint16(e.local + 28, true);
    const datos = bytes.subarray(inicio, inicio + e.comprimido);
    if (e.metodo === 0) return utf8.decode(datos);
    if (e.metodo !== 8) throw new Error('Compresión no soportada en ' + nombre);
    const flujo = new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return utf8.decode(await new Response(flujo).arrayBuffer());
  }

  return { nombres: [...entradas.keys()], texto };
}
