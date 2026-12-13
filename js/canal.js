// Nombre del canal entre la ventana de control y la del salón.
// Mensajes control → salón: { tipo: 'mostrar', cita, pagina, px, total }, { tipo: 'negro' }, { tipo: 'hola?' }.
// Mensajes salón → control: { tipo: 'hola', ancho, alto }, { tipo: 'tecla', tecla }, { tipo: 'adios' }.
export const CANAL = 'textos-biblicos';
