import { formatoSoles, formatoSolesOpcional } from '../lib/formato.js';

export function colorGanancia(valor) {
  if (valor === null || valor === undefined) return 'text-texto-suave';
  if (valor < 0) return 'text-peligro';
  if (valor > 0) return 'text-exito';
  return 'text-texto-suave';
}

/** Celda reutilizable de métrica financiera (etiqueta arriba, monto tabular abajo). */
export function CeldaMetrica({ etiqueta, valor, color = 'text-texto', colSpan }) {
  return (
    <div className="min-w-0" style={colSpan ? { gridColumn: `span ${colSpan}` } : undefined}>
      <dt className="text-[11px] font-medium leading-tight text-texto-suave">{etiqueta}</dt>
      <dd className={`tnum mt-0.5 truncate text-[15px] font-semibold ${color}`}>{valor}</dd>
    </div>
  );
}

/**
 * Cuadrícula compartida de los 7 indicadores de rentabilidad de una compra
 * (6 métricas en 3 columnas y la séptima debajo ocupando el ancho disponible).
 */
export default function CuadriculaRentabilidad({
  costoUnidad,
  unidadesPorPack,
  ventaUnidad,
  ventaUnidadDefinida,
  ventaPack,
  ventaPackDefinida,
  gananciaUnidad,
  className = '',
}) {
  const costoPack = costoUnidad * unidadesPorPack;
  const ventaU = ventaUnidadDefinida ? ventaUnidad : null;
  const ventaP = ventaPackDefinida ? ventaPack : null;

  const gananciaPackUnidades = ventaU !== null ? ventaU * unidadesPorPack - costoPack : null;
  const gananciaPackCompleta = ventaP !== null ? ventaP - costoPack : null;

  return (
    <dl className={`grid grid-cols-3 gap-x-2 gap-y-2.5 ${className}`}>
      <CeldaMetrica etiqueta="Costo/u" valor={formatoSoles(costoUnidad)} />
      <CeldaMetrica
        etiqueta="Venta/u"
        valor={ventaUnidadDefinida ? formatoSoles(ventaU) : '—'}
        color={ventaUnidadDefinida ? 'text-texto' : 'text-texto-tenue'}
      />
      <CeldaMetrica
        etiqueta="Ganancia/u"
        valor={formatoSolesOpcional(gananciaUnidad)}
        color={colorGanancia(gananciaUnidad)}
      />
      <CeldaMetrica etiqueta="Costo/pack" valor={formatoSoles(costoPack)} />
      <CeldaMetrica
        etiqueta="Venta/pack"
        valor={formatoSolesOpcional(ventaP)}
        color={ventaPackDefinida ? 'text-texto' : 'text-texto-tenue'}
      />
      <CeldaMetrica
        etiqueta="Ganancia pack (unidades)"
        valor={formatoSolesOpcional(gananciaPackUnidades)}
        color={colorGanancia(gananciaPackUnidades)}
      />
      <CeldaMetrica
        etiqueta="Ganancia pack (venta completa)"
        colSpan={3}
        valor={formatoSolesOpcional(gananciaPackCompleta)}
        color={colorGanancia(gananciaPackCompleta)}
      />
    </dl>
  );
}
