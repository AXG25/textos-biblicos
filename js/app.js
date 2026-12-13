// Ventana de control: importar la Biblia, armar listas de textos y (con envivo.js)
// pasarlos a la pantalla del salón.
import { leerBiblia, MENSAJE_ARCHIVO_MALO } from './epub.js';
import { leerCita, nombreCita, versiculosDe } from './citas.js';
import * as almacen from './almacen.js';
import { agregar, mover, quitar, duplicar } from './lista.js';

const $ = (id) => document.getElementById(id);
const COLORES = ['#F2C230', '#4C8DF6', '#3FA34D', '#E8772E', '#9B6BD8', '#26A69A'];
const ESTADOS = { 'en-pantalla': 'En pantalla', 'en-espera': 'En espera', 'en-vivo': 'En vivo', mostrado: 'Mostrado' };
const PISTA = 'Escribe el capítulo y el versículo, por ejemplo: Jn 3:16';

export const app = {
  biblia: null,
  listas: [],
  abiertaId: null,
  // La tarea en vivo (envivo.js) los reemplaza: estado de cada fila en la TV,
  // cuántas pantallas ocupa, y qué hacer con un texto agregado con Ctrl+Enter.
  estadoEnVivo: () => null,
  pantallasDe: () => 1,
  alAgregarEnVivo: () => {},
  alMostrarItem: () => {},
  alCambiarLista: () => {},
};

/* ---------- utilidades ---------- */

const icono = (nombre) => `<svg class="ico" aria-hidden="true"><use href="#i-${nombre}"/></svg>`;
const html = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function fecha(ms) {
  const partes = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(ms);
  const t = partes.filter((p) => p.type !== 'literal').map((p) => p.value.replace('.', '')).join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const plural = (n, uno, varios) => (n === 0 ? `sin ${varios}` : `${n} ${n === 1 ? uno : varios}`);

export const listaAbierta = () => app.listas.find((l) => l.id === app.abiertaId) ?? null;
export const nombreDe = (cita) => nombreCita(cita, app.biblia.libros);

/** Inicio del texto de una cita, en una sola línea. */
export function inicioDe(cita) {
  return (versiculosDe(cita, app.biblia)[0]?.texto ?? '').replace(/\n/g, ' ');
}

/** Reemplaza la lista en memoria, pinta y la guarda (el orden de guardado se respeta). */
export async function guardar(lista) {
  app.listas = app.listas.map((l) => (l.id === lista.id ? lista : l));
  pintar();
  app.alCambiarLista(lista);
  await almacen.guardarLista(lista);
}

/* ---------- pintar ---------- */

export function pintar() {
  const vista = app.biblia ? 'listas' : 'bienvenida';
  document.body.dataset.vista = vista;
  $('bienvenida').hidden = vista !== 'bienvenida';
  $('hoja').hidden = vista !== 'listas';
  $('mando').hidden = vista !== 'listas';
  pintarRiel();
  if (vista === 'listas') pintarHoja();
}

function pintarRiel() {
  $('listas').innerHTML = app.listas.map((l, i) => `
    <li><button type="button" class="pestana" data-id="${l.id}" style="--color:${l.color ?? COLORES[i % COLORES.length]}"
      ${l.id === app.abiertaId && app.biblia ? 'aria-current="page"' : ''}>
      <span class="pestana-nombre">${html(l.nombre)}</span>
      <small>${fecha(l.creada)} · ${plural(l.textos.length, 'texto', 'textos')}</small>
    </button></li>`).join('');
  $('estado-biblia').innerHTML = app.biblia
    ? 'Biblia: <b>Traducción del Nuevo Mundo (2019)</b> cargada en este PC'
    : 'Biblia: todavía no está cargada en este PC';
}

function pintarHoja() {
  const lista = listaAbierta();
  if (!lista) return;
  const titulo = $('titulo-lista');
  if (document.activeElement !== titulo) titulo.value = lista.nombre;
  const mostrados = lista.textos.filter((t) => t.mostrado).length;
  $('resumen-lista').textContent = [fecha(lista.creada), plural(lista.textos.length, 'texto', 'textos'),
    mostrados ? plural(mostrados, 'mostrado', 'mostrados') : null].filter(Boolean).join(' · ');
  if (!$('acciones-lista').querySelector('.pregunta')) {
    $('acciones-lista').innerHTML = '<button id="borrar-lista" class="boton boton-suave" type="button">Borrar lista</button>';
  }

  const foco = document.activeElement?.closest?.('.fila')?.dataset.id;
  $('textos').innerHTML = lista.textos.map((item, i) => pintarFila(item, i)).join('');
  $('lista-vacia').hidden = lista.textos.length > 0;
  if (foco) $('textos').querySelector(`[data-id="${foco}"]`)?.focus();
}

/** Estado visible de una fila: lo que diga la TV y, si no, sus marcas guardadas. */
export function estadoDe(item) {
  return app.estadoEnVivo(item) ?? (item.enVivo ? 'en-vivo' : item.mostrado ? 'mostrado' : '');
}

function pintarFila(item, i) {
  const estado = estadoDe(item);
  const pantallas = app.pantallasDe(item);
  const etiqueta = ESTADOS[estado] ?? (pantallas > 1 ? `${pantallas} pantallas` : '');
  return `
    <li class="fila tarjeta" tabindex="0" draggable="true" data-id="${item.id}" data-estado="${estado}">
      <span class="asa" title="Arrastra para mover">${icono('asa')}</span>
      <span class="numero">${i + 1}</span>
      <span class="celda-cita"><span class="nombre">${html(nombreDe(item.cita))}</span>${item.enVivo ? '<span class="nuevo">Nuevo</span>' : ''}</span>
      <span class="inicio">${html(inicioDe(item.cita))}</span>
      <span class="estado">${estado === 'mostrado' ? icono('hecho') : ''}${etiqueta}</span>
      <span class="acciones">
        <button type="button" class="boton-icono" data-accion="duplicar" aria-label="Duplicar" title="Duplicar">${icono('copiar')}</button>
        <button type="button" class="boton-icono" data-accion="quitar" aria-label="Quitar" title="Quitar">${icono('quitar')}</button>
      </span>
    </li>`;
}

function enfocarFila(id) {
  $('textos').querySelector(`[data-id="${id}"]`)?.focus();
}

/* ---------- listas ---------- */

function abrir(id) {
  app.abiertaId = id;
  localStorage.setItem('lista-abierta', id);
  cerrarElegir();
  pintar();
  app.alCambiarLista(listaAbierta());
}

async function nuevaLista({ enfocar = true } = {}) {
  const lista = {
    id: crypto.randomUUID(), nombre: 'Lista sin nombre', creada: Date.now(),
    color: COLORES[app.listas.length % COLORES.length], textos: [],
  };
  app.listas = [lista, ...app.listas];
  abrir(lista.id);
  if (enfocar) { $('titulo-lista').focus(); $('titulo-lista').select(); }
  await almacen.guardarLista(lista);
}

$('nueva-lista').addEventListener('click', () => nuevaLista());
$('listas').addEventListener('click', (e) => {
  const id = e.target.closest('.pestana')?.dataset.id;
  if (id && app.biblia) abrir(id);
});

// Renombrar en el título: se guarda al escribir (con una pausa) y al salir.
let esperaNombre;
const titulo = $('titulo-lista');
function guardarNombre() {
  clearTimeout(esperaNombre);
  const lista = listaAbierta();
  const nombre = titulo.value.trim() || 'Lista sin nombre';
  if (lista && lista.nombre !== nombre) guardar({ ...lista, nombre });
}
titulo.addEventListener('input', () => { clearTimeout(esperaNombre); esperaNombre = setTimeout(guardarNombre, 400); });
titulo.addEventListener('blur', () => { guardarNombre(); titulo.value = listaAbierta()?.nombre ?? ''; });
titulo.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); campo.focus(); }
  if (e.key === 'Escape') { titulo.value = listaAbierta()?.nombre ?? ''; campo.focus(); }
});

// Borrar con confirmación en la misma línea (sin ventanas emergentes).
$('acciones-lista').addEventListener('click', async (e) => {
  const caja = $('acciones-lista');
  if (e.target.closest('#borrar-lista')) {
    caja.innerHTML = `<span class="pregunta">¿Borrar esta lista?</span>
      <button id="confirmar-borrar" class="boton boton-peligro" type="button">Borrar</button>
      <button id="cancelar-borrar" class="boton" type="button">Cancelar</button>`;
    $('cancelar-borrar').focus();
  } else if (e.target.closest('#cancelar-borrar')) {
    caja.innerHTML = '';
    pintarHoja();
    $('borrar-lista').focus();
  } else if (e.target.closest('#confirmar-borrar')) {
    const id = app.abiertaId;
    caja.innerHTML = '';
    app.listas = app.listas.filter((l) => l.id !== id);
    await almacen.borrarLista(id);
    if (app.listas.length) abrir(app.listas[0].id);
    else await nuevaLista();   // siempre queda una lista donde escribir
  }
});

/* ---------- filas: reordenar, quitar, duplicar ---------- */

const filas = $('textos');

async function cambiar(lista, enfocarId) {
  await guardar(lista);
  if (enfocarId) enfocarFila(enfocarId);
}

filas.addEventListener('click', (e) => {
  const fila = e.target.closest('.fila');
  if (!fila) return;
  const accion = e.target.closest('[data-accion]')?.dataset.accion;
  const lista = listaAbierta();
  if (accion === 'duplicar') cambiar(duplicar(lista, fila.dataset.id), fila.dataset.id);
  else if (accion === 'quitar') quitarFila(fila);
  else if (!e.target.closest('.asa')) app.alMostrarItem(fila.dataset.id);
});

function quitarFila(fila) {
  const vecina = fila.nextElementSibling ?? fila.previousElementSibling;
  cambiar(quitar(listaAbierta(), fila.dataset.id), vecina?.dataset.id);
}

filas.addEventListener('keydown', (e) => {
  const fila = e.target;
  if (!fila.classList?.contains('fila')) return;
  const id = fila.dataset.id;
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    e.preventDefault();
    cambiar(mover(listaAbierta(), id, e.key === 'ArrowUp' ? -1 : 1), id);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    (e.key === 'ArrowUp' ? fila.previousElementSibling : fila.nextElementSibling)?.focus();
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    quitarFila(fila);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    app.alMostrarItem(id);
  }
});

// Arrastrar y soltar para reordenar.
let arrastrado = null;
const limpiarMarcas = () => filas.querySelectorAll('.soltar-antes, .soltar-despues, .arrastrando')
  .forEach((f) => f.classList.remove('soltar-antes', 'soltar-despues', 'arrastrando'));
filas.addEventListener('dragstart', (e) => {
  const fila = e.target.closest?.('.fila');
  if (!fila) return;
  arrastrado = fila.dataset.id;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', arrastrado);
  fila.classList.add('arrastrando');
});
filas.addEventListener('dragover', (e) => {
  const fila = e.target.closest('.fila');
  if (!arrastrado || !fila) return;
  e.preventDefault();
  const r = fila.getBoundingClientRect();
  const antes = e.clientY < r.top + r.height / 2;
  filas.querySelectorAll('.soltar-antes, .soltar-despues').forEach((f) => f.classList.remove('soltar-antes', 'soltar-despues'));
  fila.classList.add(antes ? 'soltar-antes' : 'soltar-despues');
});
filas.addEventListener('drop', (e) => {
  const fila = e.target.closest('.fila');
  if (!arrastrado || !fila) return;
  e.preventDefault();
  const ids = listaAbierta().textos.map((t) => t.id);
  const desde = ids.indexOf(arrastrado);
  let hasta = ids.indexOf(fila.dataset.id) + (fila.classList.contains('soltar-despues') ? 1 : 0);
  if (desde < hasta) hasta -= 1;
  const id = arrastrado;
  arrastrado = null;
  limpiarMarcas();
  if (hasta !== desde) cambiar(mover(listaAbierta(), id, hasta - desde), id);
});
filas.addEventListener('dragend', () => { arrastrado = null; limpiarMarcas(); });

/* ---------- agregar textos escribiendo la cita ---------- */

const campo = $('campo-cita');
let esperaError;

function aviso(tipo, contenido) {
  const p = $('vista-previa');
  p.className = `vista-previa ${tipo}`;
  p.innerHTML = contenido;
  $('caja-campo').classList.toggle('con-error', tipo === 'error');
}
const mostrarError = (mensaje) => aviso('error', `${icono('alerta')}<span>${html(mensaje)}</span>`);

function previsualizar() {
  clearTimeout(esperaError);
  const texto = campo.value.trim();
  if (!texto) return aviso('', '');
  if (!/\d/.test(texto)) return aviso('pista', html(PISTA));
  const r = leerCita(texto, app.biblia);
  if (r.ok) {
    return aviso('previa', `<b>${html(nombreDe(r.cita))}</b><span class="recorte">— ${html(inicioDe(r.cita))}</span>`);
  }
  // El error se muestra tras una pausa: mientras se escribe, "Mt 24:8-" aún no es un error.
  aviso('pista', '');
  esperaError = setTimeout(() => mostrarError(r.error), 600);
}

async function agregarDesdeCampo(enVivo) {
  clearTimeout(esperaError);
  const r = leerCita(campo.value, app.biblia);
  if (!r.ok) { mostrarError(r.error); return; }
  const lista = agregar(listaAbierta(), r.cita, { enVivo });
  campo.value = '';
  aviso('pista', `Agregado: ${html(nombreDe(r.cita))}`);
  const item = lista.textos.at(-1);
  await guardar(lista);
  filas.querySelector(`[data-id="${item.id}"]`)?.scrollIntoView({ block: 'nearest' });
  if (enVivo) app.alAgregarEnVivo(item);
}

campo.addEventListener('input', previsualizar);
campo.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); agregarDesdeCampo(e.ctrlKey || e.metaKey); }
  if (e.key === 'Escape') { campo.value = ''; previsualizar(); }
});

/* ---------- elegir libro → capítulo → versículos ---------- */

const panel = $('elegir');
let eleccion = null;

function abrirElegir() {
  eleccion = { libro: null, capitulo: null, versos: new Set(), ancla: null };
  panel.hidden = false;
  $('abrir-elegir').setAttribute('aria-expanded', 'true');
  pintarElegir();
  panel.querySelector('button')?.focus();
}
function cerrarElegir() {
  panel.hidden = true;
  eleccion = null;
  $('abrir-elegir').setAttribute('aria-expanded', 'false');
}
$('abrir-elegir').addEventListener('click', () => (panel.hidden ? abrirElegir() : cerrarElegir()));

const citaElegida = () => ({
  libro: eleccion.libro, capitulo: eleccion.capitulo, versiculos: [...eleccion.versos].sort((a, b) => a - b),
});

function pintarElegir() {
  const { libros } = app.biblia;
  const casilla = (valor, texto, extra = '') => `<button type="button" class="casilla" data-valor="${valor}" ${extra}>${texto}</button>`;
  if (!eleccion.libro) {
    const grupo = (desde, hasta) => libros.slice(desde, hasta).map((l) => casilla(l.n, html(l.nombre))).join('');
    panel.innerHTML = `
      <div class="elegir-cabeza"><h3>Elige el libro</h3><button type="button" class="boton boton-suave" data-paso="cerrar">Cerrar</button></div>
      <h4 class="rotulo">Escrituras Hebreas y Arameas</h4><div class="rejilla">${grupo(0, 39)}</div>
      <h4 class="rotulo">Escrituras Griegas Cristianas</h4><div class="rejilla">${grupo(39, 66)}</div>`;
    return;
  }
  const libro = libros[eleccion.libro - 1];
  if (!eleccion.capitulo) {
    panel.innerHTML = `
      <div class="elegir-cabeza"><button type="button" class="boton boton-suave" data-paso="libros">${icono('izquierda')}Libros</button>
        <h3>${html(libro.nombre)}</h3><button type="button" class="boton boton-suave" data-paso="cerrar">Cerrar</button></div>
      <div class="rejilla rejilla-numeros">${Array.from({ length: libro.capitulos }, (_, i) => casilla(i + 1, i + 1)).join('')}</div>`;
    return;
  }
  const textos = app.biblia.capitulos[`${libro.n}.${eleccion.capitulo}`];
  const atras = libro.capitulos === 1 ? `data-paso="libros">${icono('izquierda')}Libros` : `data-paso="capitulos">${icono('izquierda')}Capítulos`;
  const cita = citaElegida();
  panel.innerHTML = `
    <div class="elegir-cabeza"><button type="button" class="boton boton-suave" ${atras}</button>
      <h3>${html(nombreDe({ ...cita, versiculos: [] }))}</h3><button type="button" class="boton boton-suave" data-paso="cerrar">Cerrar</button></div>
    <div class="rejilla rejilla-numeros">${textos.map((t, i) => casilla(i + 1, i + 1,
      t === null ? 'disabled title="No tiene texto en esta traducción"' : `aria-pressed="${eleccion.versos.has(i + 1)}"`)).join('')}</div>
    <div class="elegir-pie"><p>Clic para elegir versículos; Mayús + clic para un rango. Sin elegir ninguno, se agrega el capítulo entero.</p>
      <button type="button" class="boton boton-tinta" data-paso="agregar">${icono('mas')}Agregar ${html(nombreDe(cita))}</button></div>`;
}

panel.addEventListener('click', async (e) => {
  const paso = e.target.closest('[data-paso]')?.dataset.paso;
  const valor = Number(e.target.closest('[data-valor]')?.dataset.valor);
  if (paso === 'cerrar') { cerrarElegir(); campo.focus(); return; }
  if (paso === 'libros') Object.assign(eleccion, { libro: null, capitulo: null });
  else if (paso === 'capitulos') eleccion.capitulo = null;
  else if (paso === 'agregar') {
    const cita = citaElegida();
    cerrarElegir();
    await guardar(agregar(listaAbierta(), cita));
    aviso('pista', `Agregado: ${html(nombreDe(cita))}`);
    campo.focus();
    return;
  } else if (!valor) return;
  else if (!eleccion.libro) {
    eleccion.libro = valor;
    if (app.biblia.libros[valor - 1].capitulos === 1) eleccion.capitulo = 1;
  } else if (!eleccion.capitulo) eleccion.capitulo = valor;
  else {
    // Versículos: clic alterna uno; Mayús + clic marca el rango desde el último.
    const textos = app.biblia.capitulos[`${eleccion.libro}.${eleccion.capitulo}`];
    if (e.shiftKey && eleccion.ancla) {
      const [a, b] = [Math.min(eleccion.ancla, valor), Math.max(eleccion.ancla, valor)];
      for (let v = a; v <= b; v++) if (textos[v - 1] !== null) eleccion.versos.add(v);
    } else if (eleccion.versos.has(valor)) eleccion.versos.delete(valor);
    else eleccion.versos.add(valor);
    eleccion.ancla = valor;
  }
  pintarElegir();
  (panel.querySelector(`[data-valor="${valor}"]`) ?? panel.querySelector('.casilla, button'))?.focus();
});
panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cerrarElegir(); campo.focus(); } });

/* ---------- importar la Biblia ---------- */

const entrada = $('archivo-biblia');
let importando = false;

function avisoImportar(texto) {
  $('aviso-bienvenida').textContent = app.biblia ? '' : texto;
  $('aviso-riel').textContent = app.biblia ? texto : '';
}
function progreso(fraccion) {
  if (app.biblia) {
    $('estado-biblia').textContent = `Leyendo la Biblia… ${Math.round(fraccion * 100)} %`;
  } else {
    $('importando').hidden = false;
    $('progreso').value = fraccion;
  }
}

async function importar(archivo) {
  if (!archivo || importando) return;
  importando = true;
  avisoImportar('');
  progreso(0);
  try {
    const biblia = await leerBiblia(new Uint8Array(await archivo.arrayBuffer()), progreso);
    try {
      await almacen.guardarBiblia(biblia);
    } catch (e) {
      throw new Error(`No se pudo guardar la Biblia en este PC (${e?.message ?? e}). Libera espacio e inténtalo de nuevo.`, { cause: e });
    }
    // Pide que el navegador no borre la Biblia para liberar espacio.
    navigator.storage?.persist?.().catch(() => {});
    app.biblia = biblia;
    if (!app.listas.length) await nuevaLista({ enfocar: false });
    pintar();
    campo.focus();
  } catch (e) {
    avisoImportar(e.cause ? e.message : MENSAJE_ARCHIVO_MALO);
  } finally {
    importando = false;
    $('importando').hidden = true;
    pintarRiel();
  }
}

entrada.addEventListener('change', () => { importar(entrada.files[0]); entrada.value = ''; });
$('abrir-archivo').addEventListener('click', () => entrada.click());
$('cambiar-archivo').addEventListener('click', () => entrada.click());

// Soltar el archivo en la ventana (el navegador no debe abrirlo por su cuenta).
const conArchivos = (e) => e.dataTransfer?.types?.includes('Files');
document.addEventListener('dragover', (e) => {
  if (!conArchivos(e)) return;
  e.preventDefault();
  document.body.classList.add('soltando');
});
document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('soltando'); });
document.addEventListener('drop', (e) => {
  if (!conArchivos(e)) return;
  e.preventDefault();
  document.body.classList.remove('soltando');
  importar(e.dataTransfer.files[0]);
});

/* ---------- arranque ---------- */

async function iniciar() {
  try {
    [app.biblia, app.listas] = await Promise.all([almacen.cargarBiblia(), almacen.cargarListas()]);
  } catch (e) {
    pintar();
    avisoImportar(`Este navegador no deja guardar datos (${e?.message ?? e}). Abre la app en Chrome o Edge, sin modo incógnito.`);
    return;
  }
  const guardada = localStorage.getItem('lista-abierta');
  app.abiertaId = app.listas.some((l) => l.id === guardada) ? guardada : app.listas[0]?.id ?? null;
  if (app.biblia && !app.listas.length) await nuevaLista({ enfocar: false });
  pintar();
  if (app.biblia) campo.focus();
}

export const listo = iniciar();
