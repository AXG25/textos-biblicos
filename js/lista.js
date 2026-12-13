// Operaciones sobre una lista de textos. Nunca cambian la lista recibida:
// devuelven una nueva, para guardar y volver a pintar sin sorpresas.

const nuevoId = () => crypto.randomUUID();

/** Agrega una cita al final. */
export function agregar(lista, cita, { enVivo = false } = {}) {
  const item = { id: nuevoId(), cita };
  if (enVivo) item.enVivo = true;
  return { ...lista, textos: [...lista.textos, item] };
}

/** Mueve un texto `delta` puestos (negativo = hacia arriba), sin salirse de la lista. */
export function mover(lista, id, delta) {
  const textos = [...lista.textos];
  const desde = textos.findIndex((t) => t.id === id);
  if (desde < 0) return lista;
  const hasta = Math.max(0, Math.min(textos.length - 1, desde + delta));
  textos.splice(hasta, 0, ...textos.splice(desde, 1));
  return { ...lista, textos };
}

export function quitar(lista, id) {
  return { ...lista, textos: lista.textos.filter((t) => t.id !== id) };
}

/** Copia un texto justo debajo; la copia empieza sin marcas. */
export function duplicar(lista, id) {
  const i = lista.textos.findIndex((t) => t.id === id);
  if (i < 0) return lista;
  const textos = [...lista.textos];
  textos.splice(i + 1, 0, { id: nuevoId(), cita: lista.textos[i].cita });
  return { ...lista, textos };
}
