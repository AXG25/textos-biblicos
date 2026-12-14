// Ventana del salón: solo pinta lo que manda la ventana de control y le reenvía las teclas.
import { CANAL } from './canal.js';
import { pintar } from './diapositiva.js';

const canal = new BroadcastChannel(CANAL);
const lienzo = document.getElementById('lienzo');

// inicio: recién abierta o recargada (el control vuelve a mandar lo que había);
// completa: ocupa toda la pantalla (clic o F11), para dejar de mostrar la ayuda.
const saludar = (inicio = false) => canal.postMessage({
  tipo: 'hola', ancho: innerWidth, alto: innerHeight, inicio,
  completa: innerWidth >= screen.width && innerHeight >= screen.height,
});

canal.onmessage = ({ data }) => {
  if (data.tipo === 'mostrar' || data.tipo === 'negro') document.body.classList.add('conectada');
  if (data.tipo === 'mostrar') pintar(lienzo, data.cita, data.pagina, data.px, data.total);
  else if (data.tipo === 'negro') lienzo.replaceChildren();
  else if (data.tipo === 'hola?') saludar();
};

// El control vuelve a medir y paginar si cambia el tamaño (p. ej. al pasar a pantalla completa).
let espera;
addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(saludar, 150); });
addEventListener('pagehide', () => canal.postMessage({ tipo: 'adios' }));

// Las teclas no actúan aquí: se reenvían al control, que es quien decide.
const TECLAS = {
  ArrowRight: 'siguiente', ' ': 'siguiente', PageDown: 'siguiente',
  ArrowLeft: 'anterior', PageUp: 'anterior',
  b: 'negro', B: 'negro', '.': 'negro',
};
addEventListener('keydown', (e) => {
  const tecla = TECLAS[e.key];
  if (!tecla || e.ctrlKey || e.altKey || e.metaKey) return;
  e.preventDefault();
  canal.postMessage({ tipo: 'tecla', tecla });
});

// Un clic pasa a pantalla completa (así tapa la barra de tareas); Esc o doble clic salen.
addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
});
addEventListener('dblclick', () => { if (document.fullscreenElement) document.exitFullscreen(); });

// El puntero se esconde si no se mueve, para que no se vea en la TV.
let reposo;
const moverPuntero = () => {
  document.body.classList.remove('quieto');
  clearTimeout(reposo);
  reposo = setTimeout(() => document.body.classList.add('quieto'), 2000);
};
addEventListener('mousemove', moverPuntero);
moverPuntero();

// Que el PC no apague la pantalla en plena reunión.
async function noDormir() {
  try { if (document.visibilityState === 'visible') await navigator.wakeLock?.request('screen'); } catch {}
}
document.addEventListener('visibilitychange', noDormir);
noDormir();

saludar(true);

// Sin internet también abre (sw.js; normalmente ya lo registró la ventana de control).
navigator.serviceWorker?.register('./sw.js').catch(() => {});
