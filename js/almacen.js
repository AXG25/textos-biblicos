// Guarda la Biblia importada y las listas en este PC (IndexedDB). Nada sale del navegador.

const BASE = 'textos-biblicos';
let conexion;

function abrir() {
  conexion ??= new Promise((ok, mal) => {
    const pedido = indexedDB.open(BASE, 1);
    pedido.onupgradeneeded = () => {
      pedido.result.createObjectStore('biblia');
      pedido.result.createObjectStore('listas', { keyPath: 'id' });
    };
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => mal(pedido.error);
  });
  return conexion;
}

/** Ejecuta `hacer(almacen)` en una transacción y espera a que termine. */
async function con(nombre, modo, hacer) {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const tx = db.transaction(nombre, modo);
    const pedido = hacer(tx.objectStore(nombre));
    tx.oncomplete = () => ok(pedido?.result);
    tx.onerror = () => mal(tx.error);
    tx.onabort = () => mal(tx.error);
  });
}

/** Reemplaza la Biblia guardada (un solo registro, en una sola transacción). */
export const guardarBiblia = (biblia) => con('biblia', 'readwrite', (s) => { s.clear(); s.put(biblia, 'actual'); });
export const cargarBiblia = async () => (await con('biblia', 'readonly', (s) => s.get('actual'))) ?? null;

export const cargarListas = async () => (await con('listas', 'readonly', (s) => s.getAll()))
  .sort((a, b) => b.creada - a.creada);   // la más reciente primero
export const guardarLista = (lista) => con('listas', 'readwrite', (s) => { s.put(lista); });
export const borrarLista = (id) => con('listas', 'readwrite', (s) => { s.delete(id); });
