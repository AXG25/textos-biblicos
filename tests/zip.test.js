import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirZip } from '../js/zip.js';
import { crearZip } from './ayudas/zip.js';

const archivos = { 'mimetype': 'application/epub+zip', 'OEBPS/a.xhtml': 'Génesis “¡Mira!” — ñandú' };

for (const comprimir of [true, false]) {
  test(`lee archivos ${comprimir ? 'comprimidos' : 'guardados'} con tildes`, async () => {
    const zip = abrirZip(crearZip(archivos, { comprimir }));
    assert.deepEqual(zip.nombres, ['mimetype', 'OEBPS/a.xhtml']);
    assert.equal(await zip.texto('OEBPS/a.xhtml'), archivos['OEBPS/a.xhtml']);
    assert.equal(await zip.texto('mimetype'), 'application/epub+zip');
  });
}

test('rechaza bytes que no son zip', () => {
  assert.throws(() => abrirZip(new TextEncoder().encode('%PDF-1.7 esto no es un zip')), { message: 'No es un archivo ZIP.' });
});

test('avisa si falta un archivo', async () => {
  const zip = abrirZip(crearZip(archivos));
  await assert.rejects(zip.texto('OEBPS/no.xhtml'), { message: 'No existe OEBPS/no.xhtml' });
});
