import { redondear2 } from './calculos.js';

const formatoNumero = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Redondea a 2 decimales y devuelve "S/ 1.78". */
export function formatoSoles(valor) {
  if (!Number.isFinite(Number(valor))) return 'S/ 0.00';
  return `S/ ${formatoNumero.format(redondear2(Number(valor)))}`;
}

/** Igual que formatoSoles, pero muestra "—" cuando el precio no está definido. */
export function formatoSolesOpcional(valor) {
  if (valor === null || valor === undefined) return '—';
  return formatoSoles(valor);
}

/** Porcentaje con 2 decimales: "6.67%". */
export function formatoPorcentaje(valor) {
  if (!Number.isFinite(Number(valor))) return '0.00%';
  return `${formatoNumero.format(Math.abs(Number(valor)))}%`;
}

/** Convierte "1.234,56" o "1234.56" en número. Devuelve NaN si no es válido. */
export function aNumero(texto) {
  if (typeof texto === 'number') return texto;
  const limpio = String(texto ?? '')
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.');
  if (limpio === '') return NaN;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : NaN;
}

/** Fecha SQL (YYYY-MM-DD) → "10/11/2026". */
export function formatoFecha(fechaISO) {
  if (!fechaISO) return '';
  const [anio, mes, dia] = String(fechaISO).slice(0, 10).split('-');
  if (!anio || !mes || !dia) return String(fechaISO);
  return `${dia}/${mes}/${anio}`;
}

/** Fecha de hoy en formato YYYY-MM-DD (hora local). */
export function hoyISO() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}
