import { describe, expect, it } from 'vitest';
import {
  analizarHistorial,
  calcularCifras,
  compararCostos,
  ordenarComprasDesc,
  redondear2,
  ultimaCompra,
} from './calculos.js';
import { aNumero, formatoFecha, formatoPorcentaje, formatoSoles } from './formato.js';

describe('calcularCifras', () => {
  it('calcula el costo unitario de las servilletas Elite Verde (32 / 18)', () => {
    const { costoUnidad, gananciaUnidad, gananciaPack } = calcularCifras({
      precioPack: 32,
      unidadesPorPack: 18,
      ventaUnidad: 2,
    });

    expect(costoUnidad).toBeCloseTo(1.7777777, 6);
    expect(redondear2(costoUnidad)).toBe(1.78);
    expect(gananciaUnidad).toBeCloseTo(0.2222222, 6);
    expect(gananciaPack).toBeCloseTo(4, 6);
  });

  it('calcula la Inca Kola de 300 ml (pack de 12 a S/ 27.60 y venta S/ 3.00)', () => {
    const { costoUnidad, gananciaUnidad, gananciaPack } = calcularCifras({
      precioPack: 27.6,
      unidadesPorPack: 12,
      ventaUnidad: 3,
    });

    expect(costoUnidad).toBeCloseTo(2.3, 10);
    expect(gananciaUnidad).toBeCloseTo(0.7, 10);
    expect(gananciaPack).toBeCloseTo(8.4, 10);
    expect(formatoSoles(costoUnidad)).toBe('S/ 2.30');
    expect(formatoSoles(gananciaUnidad)).toBe('S/ 0.70');
    expect(formatoSoles(gananciaPack)).toBe('S/ 8.40');
  });

  it('no redondea internamente los cálculos', () => {
    const cifras = calcularCifras({ precioPack: 10, unidadesPorPack: 3, ventaUnidad: 4 });
    expect(cifras.costoUnidad).not.toBe(redondear2(cifras.costoUnidad));
    expect(cifras.costoUnidad).toBeCloseTo(3.3333333, 6);
  });

  it('detecta venta a pérdida con ganancia negativa', () => {
    const { costoUnidad, gananciaUnidad, gananciaPack } = calcularCifras({
      precioPack: 30,
      unidadesPorPack: 18,
      ventaUnidad: 1.5,
    });

    expect(gananciaUnidad).toBeLessThan(0);
    expect(gananciaPack).toBeLessThan(0);
    expect(costoUnidad).toBeGreaterThan(1.5);
  });

  it('solo precio de venta por pack: deriva el precio por unidad (Agua Cielo Alcalina)', () => {
    const { costoUnidad, ventaUnidad, ventaPack, gananciaUnidad, gananciaPack } =
      calcularCifras({
        precioPack: 13,
        unidadesPorPack: 12,
        ventaUnidad: null,
        ventaPack: 16.5,
      });

    expect(costoUnidad).toBeCloseTo(13 / 12, 6);
    expect(ventaPack).toBe(16.5);
    expect(ventaUnidad).toBeCloseTo(16.5 / 12, 6);
    expect(gananciaPack).toBeCloseTo(16.5 - 13, 6);
    expect(gananciaUnidad).toBeCloseTo(16.5 / 12 - 13 / 12, 6);
  });

  it('solo precio de venta por unidad: deriva el precio del pack', () => {
    const { ventaUnidad, ventaPack, gananciaPack } = calcularCifras({
      precioPack: 27.6,
      unidadesPorPack: 12,
      ventaUnidad: 3,
      ventaPack: null,
    });

    expect(ventaUnidad).toBe(3);
    expect(ventaPack).toBeCloseTo(3 * 12, 6);
    expect(gananciaPack).toBeCloseTo(3 * 12 - 27.6, 6);
  });

  it('ambos precios de venta definidos: usa cada uno tal cual', () => {
    const { ventaUnidad, ventaPack, gananciaUnidad, gananciaPack } = calcularCifras({
      precioPack: 13,
      unidadesPorPack: 12,
      ventaUnidad: 2,
      ventaPack: 16.5,
    });

    expect(ventaUnidad).toBe(2);
    expect(ventaPack).toBe(16.5);
    expect(gananciaUnidad).toBeCloseTo(2 - 13 / 12, 6);
    expect(gananciaPack).toBeCloseTo(16.5 - 13, 6);
  });

  it('sin precio de venta: ganancias son null y no rompe', () => {
    const { costoUnidad, ventaUnidad, ventaPack, gananciaUnidad, gananciaPack } =
      calcularCifras({
        precioPack: 13,
        unidadesPorPack: 12,
        ventaUnidad: null,
        ventaPack: null,
      });

    expect(costoUnidad).toBeCloseTo(13 / 12, 6);
    expect(ventaUnidad).toBeNull();
    expect(ventaPack).toBeNull();
    expect(gananciaUnidad).toBeNull();
    expect(gananciaPack).toBeNull();
  });
});

describe('compararCostos', () => {
  it('marca la primera compra como primer registro', () => {
    expect(compararCostos(1.78, null).estado).toBe('primero');
    expect(compararCostos(1.78, undefined).estado).toBe('primero');
  });

  it('detecta que las servilletas subieron de S/ 30 a S/ 32 con 18 unidades', () => {
    const anterior = calcularCifras({ precioPack: 30, unidadesPorPack: 18, ventaUnidad: 2 }).costoUnidad;
    const actual = calcularCifras({ precioPack: 32, unidadesPorPack: 18, ventaUnidad: 2 }).costoUnidad;
    const variacion = compararCostos(actual, anterior);

    expect(variacion.estado).toBe('subio');
    expect(redondear2(variacion.diferencia)).toBe(0.11);
    expect(variacion.porcentaje).toBeCloseTo(6.6666667, 5);
    expect(formatoSoles(variacion.diferencia)).toBe('S/ 0.11');
    expect(formatoPorcentaje(variacion.porcentaje)).toBe('6.67%');
  });

  it('compara costo por unidad, no el precio del pack (cantidades distintas)', () => {
    const anterior = calcularCifras({ precioPack: 20, unidadesPorPack: 10, ventaUnidad: 3 }).costoUnidad; // 2.00
    const actual = calcularCifras({ precioPack: 30, unidadesPorPack: 15, ventaUnidad: 3 }).costoUnidad; // 2.00
    const variacion = compararCostos(actual, anterior);

    expect(variacion.estado).toBe('igual');
    expect(variacion.diferencia).toBeCloseTo(0, 10);
  });

  it('detecta bajada de costo', () => {
    const variacion = compararCostos(1.5, 2);
    expect(variacion.estado).toBe('bajo');
    expect(variacion.diferencia).toBeCloseTo(-0.5, 10);
    expect(variacion.porcentaje).toBeCloseTo(-25, 10);
    expect(formatoSoles(Math.abs(variacion.diferencia))).toBe('S/ 0.50');
  });

  it('aplica el umbral de 0.005', () => {
    expect(compararCostos(1.005, 1).estado).toBe('igual');
    expect(compararCostos(1.0049, 1).estado).toBe('igual');
    expect(compararCostos(1.0051, 1).estado).toBe('subio');
    expect(compararCostos(0.9949, 1).estado).toBe('bajo');
    expect(compararCostos(0.9951, 1).estado).toBe('igual');
  });
});

describe('historial y orden', () => {
  const compra = (id, fecha, creado_en, precio_pack, unidades_por_pack = 18) => ({
    id,
    fecha,
    creado_en,
    precio_pack,
    unidades_por_pack,
    venta_unidad: 2,
  });

  it('ordena de la más reciente a la más antigua y usa creado_en en empates', () => {
    const compras = [
      compra('a', '2026-10-01', '2026-10-01T10:00:00Z', 30),
      compra('c', '2026-11-10', '2026-11-10T09:00:00Z', 32),
      compra('b', '2026-11-10', '2026-11-10T18:00:00Z', 34),
    ];

    expect(ordenarComprasDesc(compras).map((c) => c.id)).toEqual(['b', 'c', 'a']);
    expect(ultimaCompra(compras).id).toBe('b');
  });

  it('recalcula la variación de cada compra contra la anterior', () => {
    const compras = [
      compra('nueva', '2026-11-10', '2026-11-10T09:00:00Z', 32),
      compra('vieja', '2026-10-01', '2026-10-01T09:00:00Z', 30),
      compra('medio', '2026-10-15', '2026-10-15T09:00:00Z', 31),
    ];

    const historial = analizarHistorial(compras);

    expect(historial.map((c) => c.id)).toEqual(['nueva', 'medio', 'vieja']);
    expect(historial[2].variacion.estado).toBe('primero');
    expect(historial[1].variacion.estado).toBe('subio');
    expect(historial[0].variacion.estado).toBe('subio');
    expect(historial[0].variacion.diferencia).toBeCloseTo(32 / 18 - 31 / 18, 10);
  });

  it('devuelve lista vacía sin errores', () => {
    expect(analizarHistorial([])).toEqual([]);
    expect(ultimaCompra([])).toBeNull();
  });
});

describe('formato', () => {
  it('formatea soles peruanos con 2 decimales', () => {
    expect(formatoSoles(1.77777)).toBe('S/ 1.78');
    expect(formatoSoles(0.7)).toBe('S/ 0.70');
    expect(formatoSoles(1234.5)).toBe('S/ 1,234.50');
    expect(formatoSoles(undefined)).toBe('S/ 0.00');
  });

  it('acepta coma o punto decimal', () => {
    expect(aNumero('32,50')).toBe(32.5);
    expect(aNumero('1 234.50')).toBe(1234.5);
    expect(Number.isNaN(aNumero(''))).toBe(true);
    expect(Number.isNaN(aNumero('abc'))).toBe(true);
  });

  it('formatea fechas ISO a dd/mm/aaaa', () => {
    expect(formatoFecha('2026-11-10')).toBe('10/11/2026');
  });
});
