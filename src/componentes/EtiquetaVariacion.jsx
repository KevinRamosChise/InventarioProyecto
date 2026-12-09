import { formatoPorcentaje, formatoSoles } from '../lib/formato.js';

export default function EtiquetaVariacion({ variacion, className = '' }) {
  if (!variacion) return null;

  const estilos = {
    subio: 'bg-peligro-suave text-peligro',
    bajo: 'bg-exito-suave text-exito',
    igual: 'bg-relleno text-texto-suave',
    primero: 'bg-relleno text-texto-suave',
  };

  let contenido;
  if (variacion.estado === 'subio') {
    contenido = `▲ Subió ${formatoSoles(Math.abs(variacion.diferencia))} (${formatoPorcentaje(
      variacion.porcentaje,
    )})`;
  } else if (variacion.estado === 'bajo') {
    contenido = `▼ Bajó ${formatoSoles(Math.abs(variacion.diferencia))} (${formatoPorcentaje(
      variacion.porcentaje,
    )})`;
  } else if (variacion.estado === 'igual') {
    contenido = 'Sin cambio';
  } else {
    contenido = 'Primer registro';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        estilos[variacion.estado] ?? estilos.igual
      } ${className}`}
    >
      {contenido}
    </span>
  );
}
