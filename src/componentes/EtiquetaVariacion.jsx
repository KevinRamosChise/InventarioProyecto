import { formatoPorcentaje, formatoSoles } from '../lib/formato.js';

export default function EtiquetaVariacion({ variacion, className = '' }) {
  if (!variacion) return null;

  const estilos = {
    subio: 'bg-red-50 text-red-700 border-red-200',
    bajo: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    igual: 'bg-slate-100 text-slate-600 border-slate-200',
    primero: 'bg-slate-100 text-slate-600 border-slate-200',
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
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${
        estilos[variacion.estado] ?? estilos.igual
      } ${className}`}
    >
      {contenido}
    </span>
  );
}
