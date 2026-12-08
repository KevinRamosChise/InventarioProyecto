const UMBRAL_VARIACION = 0.005;

/**
 * Redondea a 2 decimales solo para mostrar.
 * Nunca uses esta función dentro de los cálculos encadenados.
 */
export function redondear2(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/**
 * Calcula los importes de una compra sin redondear.
 */
export function calcularCifras({ precioPack, unidadesPorPack, ventaUnidad }) {
  const unidades = Number(unidadesPorPack);
  const precio = Number(precioPack);
  const venta = Number(ventaUnidad);

  const costoUnidad = precio / unidades;
  const gananciaUnidad = venta - costoUnidad;
  const gananciaPack = venta * unidades - precio;

  return { costoUnidad, gananciaUnidad, gananciaPack };
}

/**
 * Compara el costo por unidad actual contra el de la compra anterior.
 * Devuelve estado: 'primero' | 'subio' | 'bajo' | 'igual'.
 */
export function compararCostos(costoActual, costoAnterior) {
  if (costoAnterior === null || costoAnterior === undefined || Number.isNaN(costoAnterior)) {
    return { estado: 'primero', diferencia: 0, porcentaje: 0 };
  }

  const diferencia = costoActual - costoAnterior;
  const porcentaje = costoAnterior === 0 ? 0 : (diferencia / costoAnterior) * 100;

  if (diferencia > UMBRAL_VARIACION) {
    return { estado: 'subio', diferencia, porcentaje };
  }
  if (diferencia < -UMBRAL_VARIACION) {
    return { estado: 'bajo', diferencia, porcentaje };
  }
  return { estado: 'igual', diferencia, porcentaje };
}

function ordenAscendente(a, b) {
  const fechaA = String(a.fecha);
  const fechaB = String(b.fecha);
  if (fechaA !== fechaB) return fechaA < fechaB ? -1 : 1;

  const creadoA = String(a.creado_en ?? '');
  const creadoB = String(b.creado_en ?? '');
  if (creadoA !== creadoB) return creadoA < creadoB ? -1 : 1;

  return String(a.id ?? '').localeCompare(String(b.id ?? ''));
}

/** Historial de la compra más reciente a la más antigua. */
export function ordenarComprasDesc(compras = []) {
  return [...compras].sort((a, b) => ordenAscendente(b, a));
}

/**
 * Añade cifras y variación a cada compra del producto y devuelve
 * el historial ordenado de la más reciente a la más antigua.
 */
export function analizarHistorial(compras = []) {
  const ascendente = [...compras].sort(ordenAscendente);
  let costoAnterior = null;

  const analizadas = ascendente.map((compra) => {
    const cifras = calcularCifras({
      precioPack: compra.precio_pack,
      unidadesPorPack: compra.unidades_por_pack,
      ventaUnidad: compra.venta_unidad,
    });
    const variacion = compararCostos(cifras.costoUnidad, costoAnterior);
    costoAnterior = cifras.costoUnidad;
    return { ...compra, ...cifras, variacion };
  });

  return analizadas.reverse();
}

/** Compra más reciente (fecha y, si coincide, creado_en). */
export function ultimaCompra(compras = []) {
  return ordenarComprasDesc(compras)[0] ?? null;
}
