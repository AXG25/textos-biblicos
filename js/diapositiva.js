// Reparte un pasaje en pantallas que quepan en la TV del salón y las pinta.
// La medida real la da `cabe` (en el navegador, crearMedidor); así la lógica
// se prueba en Node con una medida falsa.

/** Tamaños de letra permitidos según el alto de la pantalla del salón. */
export function tamanos(alto) {
  return { maxPx: Math.round(alto * 0.085), minPx: Math.round(alto * 0.045) };
}

/** Mayor px entre minPx y maxPx con el que caben todas las páginas (búsqueda binaria). */
function mayorPx(paginas, cabe, { maxPx, minPx }) {
  let bajo = minPx;
  let alto = maxPx;
  while (bajo < alto) {
    const medio = Math.ceil((bajo + alto) / 2);
    if (paginas.every((p) => cabe(p, medio))) bajo = medio;
    else alto = medio - 1;
  }
  return bajo;
}

/** Parte un versículo que no cabe solo: por frases y, si una frase no cabe, por palabras. */
function partir(v, cabe, px) {
  const trozo = (texto, i) => (i === 0 ? { n: v.n, texto } : { n: v.n, texto, sigue: true });
  const cabeSolo = (texto, i) => cabe([trozo(texto, i)], px);
  const piezas = v.texto.split(/(?<=[.;:?!”])\s+/)
    .flatMap((frase) => (cabeSolo(frase, 1) ? [frase] : frase.split(/\s+/)));
  const trozos = [];
  let actual = '';
  for (const pieza of piezas) {
    const junto = actual ? `${actual} ${pieza}` : pieza;
    if (!actual || cabeSolo(junto, trozos.length)) actual = junto;
    else { trozos.push(actual); actual = pieza; }
  }
  trozos.push(actual);
  return trozos.map(trozo);
}

/**
 * Reparte los versículos en páginas.
 * Si todo cabe a minPx: una página al mayor tamaño posible.
 * Si no: páginas llenas a minPx, y al final el mayor px que sirva para todas.
 */
export function paginar(versiculos, cabe, tam) {
  if (cabe(versiculos, tam.minPx)) return { px: mayorPx([versiculos], cabe, tam), paginas: [versiculos] };
  const paginas = [];
  let actual = [];
  for (const v of versiculos) {
    if (cabe([...actual, v], tam.minPx)) { actual.push(v); continue; }
    if (actual.length) paginas.push(actual);
    if (cabe([v], tam.minPx)) { actual = [v]; continue; }
    const trozos = partir(v, cabe, tam.minPx);
    paginas.push(...trozos.slice(0, -1).map((t) => [t]));
    actual = [trozos.at(-1)];
  }
  if (actual.length) paginas.push(actual);
  return { px: mayorPx(paginas, cabe, tam), paginas };
}

/**
 * Pinta una página: el texto (número de versículo en <sup>, saltos de línea de
 * la poesía) y la cita abajo. Lo usan la ventana del salón y el espejo.
 */
export function pintar(contenedor, cita, pagina, px, total) {
  const diapo = document.createElement('div');
  diapo.className = 'diapo';
  diapo.style.setProperty('--px', `${px}px`);
  const texto = document.createElement('p');
  texto.className = 'texto';
  pagina.forEach((v, i) => {
    // En poesía cada versículo empieza en su propia línea.
    if (i > 0) texto.append(v.texto.includes('\n') || pagina[i - 1].texto.includes('\n') ? document.createElement('br') : ' ');
    if (!v.sigue) {
      const sup = document.createElement('sup');
      sup.textContent = v.n;
      texto.append(sup);
    }
    v.texto.split('\n').forEach((linea, j) => {
      if (j > 0) texto.append(document.createElement('br'));
      texto.append(linea);
    });
  });
  const pie = document.createElement('p');
  pie.className = 'cita';
  pie.textContent = total ? `${cita} · ${total}` : cita;
  diapo.append(texto, pie);
  contenedor.replaceChildren(diapo);
}

/**
 * Medidor invisible del tamaño de la pantalla del salón, con sus mismos estilos
 * (css/pantalla.css debe estar cargada y las fuentes listas).
 */
export function crearMedidor(ancho, alto) {
  document.getElementById('medidor')?.remove();
  const caja = document.createElement('div');
  caja.id = 'medidor';
  caja.className = 'lienzo';
  caja.setAttribute('aria-hidden', 'true');
  Object.assign(caja.style, {
    // Un poco más chica que la TV: otra ventana, otra escala de Windows y el texto no debe cortarse.
    position: 'fixed', left: '-30000px', top: '0', width: `${Math.round(ancho * 0.97)}px`, height: `${Math.round(alto * 0.94)}px`,
    visibility: 'hidden', pointerEvents: 'none',
  });
  document.body.append(caja);
  return (pagina, px) => {
    pintar(caja, 'Cita 1:1', pagina, px, '1/1');
    const d = caja.firstChild;
    return d.scrollHeight <= d.clientHeight && d.scrollWidth <= d.clientWidth;
  };
}
