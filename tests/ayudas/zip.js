// Arma un ZIP en memoria para las pruebas (el EPUB falso es un ZIP).
import { deflateRawSync, crc32 } from 'node:zlib';

/** crearZip({ 'ruta/archivo': 'texto' }) → bytes de un ZIP válido. */
export function crearZip(archivos, { comprimir = true } = {}) {
  const partes = [];
  const central = [];
  let desplazamiento = 0;
  for (const [nombre, contenido] of Object.entries(archivos)) {
    const datos = Buffer.from(contenido, 'utf8');
    const metodo = comprimir && nombre !== 'mimetype' ? 8 : 0;
    const guardado = metodo === 8 ? deflateRawSync(datos) : datos;
    const nom = Buffer.from(nombre, 'utf8');
    const crc = crc32(datos);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(metodo, 8); local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(guardado.length, 18); local.writeUInt32LE(datos.length, 22); local.writeUInt16LE(nom.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(metodo, 10); cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(guardado.length, 20); cen.writeUInt32LE(datos.length, 24); cen.writeUInt16LE(nom.length, 28);
    cen.writeUInt32LE(desplazamiento, 42);
    partes.push(local, nom, guardado);
    central.push(cen, nom);
    desplazamiento += local.length + nom.length + guardado.length;
  }
  const tamCentral = central.reduce((n, b) => n + b.length, 0);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(central.length / 2, 8); fin.writeUInt16LE(central.length / 2, 10);
  fin.writeUInt32LE(tamCentral, 12); fin.writeUInt32LE(desplazamiento, 16);
  return new Uint8Array(Buffer.concat([...partes, ...central, fin]));
}
