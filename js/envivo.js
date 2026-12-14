// Lo que está en la pantalla del salón: qué texto y qué página, pasar al siguiente
// o al anterior, negro, abrir la ventana y reconectar. No toca la página: avisa con
// alCambiar() y la ventana de control vuelve a pintar.
import { paginar, tamanos } from './diapositiva.js';

const LATIDO_MS = 1500;        // cada cuánto se pregunta a la ventana del salón si sigue ahí
const SIN_RESPUESTA_MS = 4000; // sin respuesta en este tiempo, se da por cerrada

/**
 * canal: BroadcastChannel; medir(ancho, alto) → cabe(pagina, px) (crearMedidor);
 * textos() → los textos de la lista abierta; contenido(item) → { cita, versiculos };
 * alCambiar(): algo cambió; alMostrar(itemId): un texto acaba de salir en pantalla.
 */
export function crearEnVivo({ canal, medir, textos, contenido, alCambiar = () => {}, alMostrar = () => {} }) {
  let tam = { ancho: 1920, alto: 1080 };  // hasta que la ventana del salón diga su tamaño
  let cabe = null;
  let cache = new Map();                   // itemId → { px, paginas } con el tamaño actual
  let actual = null;                       // { itemId, pagina }
  let negro = false;
  let ultimo = { tipo: 'negro' };          // lo último enviado (sigue valiendo si quitan el texto)
  let conectada = false;
  let completa = false;
  let ultimoHola = 0;

  const buscar = (id) => textos().find((t) => t.id === id);
  const indice = (id) => textos().findIndex((t) => t.id === id);

  function paginasDe(item) {
    let r = cache.get(item.id);
    if (!r) {
      cabe ??= medir(tam.ancho, tam.alto);
      r = paginar(contenido(item).versiculos, cabe, tamanos(tam.alto));
      cache.set(item.id, r);
    }
    return r;
  }
  const totalDe = (item) => paginasDe(item).paginas.length;

  /** Lo que mostraría "siguiente": la página que sigue o el texto que sigue en la lista. */
  function proximo() {
    const lista = textos();
    const item = actual && buscar(actual.itemId);
    if (!item) {
      const primero = lista.find((t) => !t.mostrado) ?? lista[0];
      return primero ? { itemId: primero.id, pagina: 0 } : null;
    }
    if (actual.pagina < totalDe(item) - 1) return { itemId: item.id, pagina: actual.pagina + 1 };
    const otro = lista[indice(item.id) + 1];
    return otro ? { itemId: otro.id, pagina: 0 } : null;
  }

  function previo() {
    const item = actual && buscar(actual.itemId);
    if (!item) return null;
    if (actual.pagina > 0) return { itemId: item.id, pagina: actual.pagina - 1 };
    const otro = textos()[indice(item.id) - 1];
    return otro ? { itemId: otro.id, pagina: totalDe(otro) - 1 } : null;
  }

  function mensaje() {
    const item = actual && buscar(actual.itemId);
    if (!item) return actual ? ultimo : { tipo: 'negro' };
    const { px, paginas } = paginasDe(item);
    actual.pagina = Math.min(actual.pagina, paginas.length - 1);  // al repaginar puede haber menos
    return {
      tipo: 'mostrar', cita: contenido(item).cita, pagina: paginas[actual.pagina], px,
      total: paginas.length > 1 ? `${actual.pagina + 1}/${paginas.length}` : null,
    };
  }

  function enviar() {
    if (!negro) ultimo = mensaje();
    canal.postMessage(negro ? { tipo: 'negro' } : ultimo);
    const p = proximo();
    if (p) paginasDe(buscar(p.itemId));   // lo siguiente queda paginado: el cambio será inmediato
    alCambiar();
  }

  function ir(destino) {
    // Con la TV cerrada no se avanza ni se marca "Mostrado": nadie lo vería. Se avisa y, al reabrirla, sale lo mismo.
    if (!destino || !conectada) { alCambiar(); return; }
    const nuevo = destino.itemId !== actual?.itemId;
    actual = destino;
    negro = false;
    enviar();
    if (nuevo) alMostrar(destino.itemId);
  }

  const acciones = {
    siguiente: () => ir(proximo()),
    anterior: () => ir(previo()),
    negro: () => { negro = !negro; enviar(); },
  };

  canal.addEventListener('message', ({ data }) => {
    if (data.tipo === 'hola') {
      ultimoHola = Date.now();
      const cambio = data.ancho !== tam.ancho || data.alto !== tam.alto;
      if (cambio) { tam = { ancho: data.ancho, alto: data.alto }; cabe = null; cache = new Map(); }
      const nueva = !conectada || data.inicio;
      const otraCompleta = Boolean(data.completa) !== completa;
      conectada = true;
      completa = Boolean(data.completa);
      // Ventana nueva, recargada o de otro tamaño: vuelve a mandar lo que había (repaginado).
      if (nueva || cambio) enviar();
      else if (otraCompleta) alCambiar();
    } else if (data.tipo === 'adios') {
      conectada = false;
      alCambiar();
    } else if (data.tipo === 'tecla') {
      acciones[data.tecla]?.();
    }
  });

  // Latido: si la ventana del salón deja de contestar (se colgó), se avisa aunque no dijera adiós.
  setInterval(() => {
    canal.postMessage({ tipo: 'hola?' });
    if (conectada && Date.now() - ultimoHola > SIN_RESPUESTA_MS) { conectada = false; alCambiar(); }
  }, LATIDO_MS);
  canal.postMessage({ tipo: 'hola?' });

  return {
    ...acciones,
    mostrar: (itemId, pagina = 0) => ir({ itemId, pagina }),

    /** Abre la ventana del salón, en la otra pantalla si el navegador sabe cuál es. Devuelve la ayuda a mostrar. */
    async abrirPantalla() {
      let opciones = 'popup,width=960,height=540';
      let ayuda = 'Arrastra la ventana nueva a la TV y haz clic en ella (o pulsa F11) para verla a pantalla completa.';
      try {
        if (window.screen.isExtended && 'getScreenDetails' in window) {
          const detalles = await window.getScreenDetails();   // pide permiso la primera vez
          const otra = detalles.screens.find((s) => s !== detalles.currentScreen);
          if (otra) {
            opciones = `popup,left=${otra.left},top=${otra.top},width=${otra.width},height=${otra.height}`;
            ayuda = 'Se abrió en la otra pantalla. Haz clic en ella para verla a pantalla completa (sin barra de tareas).';
          }
        }
      } catch { /* sin permiso: se abre normal y se arrastra */ }
      const ventana = window.open('./pantalla.html', 'pantalla-del-salon', opciones);
      return ventana ? ayuda : 'El navegador bloqueó la ventana. Permite las ventanas emergentes de esta página y pulsa otra vez «Abrir pantalla del salón».';
    },

    /** Cuántas pantallas ocupa un texto, solo si ya se calculó (no mide nada). */
    pantallas: (item) => cache.get(item.id)?.paginas.length ?? null,

    /** Calcula, de uno en uno y en los ratos libres, cuántas pantallas ocupa cada texto de la lista. */
    precalcular() {
      const pendiente = textos().find((t) => !cache.has(t.id));
      if (!pendiente) return;
      (window.requestIdleCallback ?? setTimeout)(() => {
        if (buscar(pendiente.id) && !cache.has(pendiente.id)) { paginasDe(pendiente); alCambiar(); }
      });
    },

    estado() {
      const item = actual && buscar(actual.itemId);
      const p = proximo();
      return {
        itemId: actual?.itemId ?? null,
        pagina: actual?.pagina ?? 0,
        total: item ? totalDe(item) : 0,
        negro,
        conectada,
        completa,
        tam,
        mensaje: negro ? { tipo: 'negro' } : ultimo,
        hayAnterior: Boolean(previo()),
        proximo: p && { ...p, total: totalDe(buscar(p.itemId)) },
      };
    },
  };
}
